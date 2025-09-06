"use client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getAllAssessments } from "@/functions/Assessment";
import { getAllSubmission } from "@/functions/Submission";
import { useUserStore } from "@/lib/userStore";
import { formatDate } from "@/lib/utils";
import { Assessment } from "@/types/Assessment";
import { Submission } from "@/types/Submission";
import { Calendar, CheckCircle, Clock, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function StudentAssessmentsPage() {
  const { user, loadUserFromCookie } = useUserStore();
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [isFetching, setIsFetching] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [courseFilter, setCourseFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    if (!user) loadUserFromCookie();
  }, [user, loadUserFromCookie]);

  useEffect(() => {
    async function fetchData() {
      setIsFetching(true);
      await Promise.all([
        getAllAssessments()
          .then((assessments) => setAssessments(assessments))
          .catch((error) => toast.error((error as Error).message))
          .finally(() => setIsFetching(false)),
        getAllSubmission()
          .then((submissions) => setSubmissions(submissions))
          .catch((error) => toast.error((error as Error).message)),
      ]);
    }
    fetchData();
  }, []);

  const isDeadlinePast = (dateString: Date) => {
    const deadline = new Date(dateString);
    const now = new Date();
    return deadline < now;
  };

  const filteredAssessments = assessments.filter((assessment) => {
    const matchesSearch = assessment.assessmentName
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesCourse =
      courseFilter === "all" || assessment.course._id === courseFilter;
    const matchesAssessmentType =
      typeFilter === "all" || assessment.assessmentType.name === typeFilter;
    const matchesStatus =
      statusFilter === "all" || isDeadlinePast(assessment.submissionDeadline)
        ? "Past"
        : "Ongoing" === statusFilter;
    return (
      matchesSearch && matchesCourse && matchesAssessmentType && matchesStatus
    );
  });

  return (
    <div className="container mx-auto py-6 px-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Assessments</h1>
          <p className="text-muted-foreground mt-1">
            Manage your tests, exams, and assignments
          </p>
        </div>
      </div>

      <Card className="mb-6 bg-white">
        <CardHeader>
          <CardTitle>All Assessments</CardTitle>
          <CardDescription>
            View and manage all assessments. Use the filters to narrow down
            results.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col lg:flex-row justify-between items-center gap-4 mb-6">
            <div className="relative w-full">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search assessments..."
                className="pl-8"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <Select value={courseFilter} onValueChange={setCourseFilter}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Filter by Course" />
              </SelectTrigger>
              <SelectContent className="bg-white">
                <SelectItem value="all">All Courses</SelectItem>
                {Array.from(
                  new Set(assessments.map((assessment) => assessment.course)),
                ).map((course, i) => (
                  <SelectItem key={i} value={course._id}>
                    {course.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent className="bg-white">
                <SelectItem value="all">All Types</SelectItem>
                {Array.from([
                  ...new Set(
                    assessments.map(
                      (assessment) => assessment.assessmentType.name,
                    ),
                  ),
                ]).map((type, i) => (
                  <SelectItem key={i} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent className="bg-white">
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Ongoing">Ongoing</SelectItem>
                <SelectItem value="Past">Past</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Assessment Type</TableHead>
                  <TableHead>Course</TableHead>
                  <TableHead>Submission Deadline</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAssessments.length > 0 ? (
                  filteredAssessments.map((assessment, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium">{i + 1}</TableCell>
                      <TableCell>{assessment.assessmentName}</TableCell>
                      <TableCell>{assessment.assessmentType.name}</TableCell>
                      <TableCell>{assessment.course.name}</TableCell>
                      <TableCell className="flex flex-col gap-1">
                        {formatDate(assessment.submissionDeadline)}
                        {isDeadlinePast(assessment.submissionDeadline) ? (
                          <Badge
                            variant="secondary"
                            className="flex items-center gap-1 w-fit"
                          >
                            <Clock className="h-3 w-3" /> Past
                          </Badge>
                        ) : (
                          <Badge
                            variant="default"
                            className="flex items-center gap-1 w-fit"
                          >
                            <Calendar className="h-3 w-3" /> Ongoing
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {submissions.find(
                          (submission) =>
                            submission.assessmentId._id === assessment._id &&
                            submission.studentId._id === user?._id,
                        ) ? (
                          <Button
                            variant="outline"
                            size="sm"
                            className="mr-2"
                            disabled={true}
                          >
                            <CheckCircle className="w-4 h-4" /> Attempted
                          </Button>
                        ) : (
                          !isDeadlinePast(assessment.submissionDeadline) && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="mr-2"
                              asChild
                            >
                              <Link
                                href={`/dashboard/assessments/${assessment._id}`}
                              >
                                <CheckCircle className="w-4 h-4" /> Attempt
                              </Link>
                            </Button>
                          )
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="text-center py-6 text-muted-foreground"
                    >
                      No assessment found matching your filters.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>

            {isFetching && (
              <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
