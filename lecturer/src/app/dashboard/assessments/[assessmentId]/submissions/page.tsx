"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  ArrowLeft,
  Search,
  Eye,
  Clock,
  FileText,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { useUserStore } from "@/lib/userStore";
import { Submission } from "@/types/Submission";
import { getAllAssessmentSubmissions } from "@/functions/Submission";
import { getOneAssessment } from "@/functions/Assessment";
import { Assessment } from "@/types/Assessment";
import { getAllStudentByRegisteredCourse } from "@/functions/RegisterCourse";
import { Student } from "@/types/Student";
import { Question } from "@/types/Question";

export default function AssessmentSubmissionsPage() {
  const { assessmentId } = useParams();
  const router = useRouter();
  const [assessment, setAssessment] = useState<Assessment>();
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const { user, loadUserFromCookie } = useUserStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("name-asc");
  const [questionsArray, setQuestionsArray] = useState<Question>();

  useEffect(() => {
    if (!user) loadUserFromCookie();
  }, [user, loadUserFromCookie]);

  async function fetchData() {
    if (typeof assessmentId !== "string") return;
    try {
      await Promise.all([
        getOneAssessment(assessmentId).then((assessment) => {
          setAssessment(assessment);
        }),
        getAllAssessmentSubmissions(assessmentId).then((submissions) =>
          setSubmissions(submissions),
        ),
      ]);
    } catch (error) {
      toast.error((error as Error).message);
      router.push("/dashboard/assessments");
    }
  }

  useEffect(() => {
    fetchData();
  }, [assessmentId]);

  useEffect(() => {
    if (!assessment?.course._id) return;
    getAllStudentByRegisteredCourse(assessment.course._id)
      .then((students) => setStudents(students))
      .catch((error) => toast.error((error as Error).message));
  }, [assessment]);

  function calculateNumberOfGradedSubmission(submissions: Submission[]) {
    return submissions.reduce(
      (total, submissions) =>
        total + (typeof submissions.scoreEarned === "number" ? 1 : 0),
      0,
    );
  }

  function calculateNumberOfPendingGradingSubmission(
    submissions: Submission[],
  ) {
    return submissions.reduce(
      (total, submission) =>
        total + (typeof submission.scoreEarned !== "number" ? 1 : 0),
      0,
    );
  }

  function calculateAverageGrade() {
    return (
      (submissions.reduce(
        (total, submission) => total + (submission?.scoreEarned ?? 0),
        0,
      ) /
        submissions.reduce(
          (total, submission) => total + (submission?.totalScore ?? 0),
          0,
        )) *
        100 || 0
    );
  }

  return (
    <div className="container mx-auto py-6 px-4">
      <div className="flex items-center mb-6">
        <Button variant="ghost" size="sm" asChild className="mr-4">
          <Link href={`/dashboard/assessments/${assessmentId}`}>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold">{assessment?.assessmentName}</h1>
          <p className="text-muted-foreground">Assessment Submissions</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        <Card className="bg-white">
          <CardContent className="my-auto">
            <div className="text-center">
              <p className="text-sm font-medium text-muted-foreground">
                Total Students
              </p>
              <p className="text-3xl font-bold">{students.length}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white">
          <CardContent className="my-auto">
            <div className="text-center">
              <p className="text-sm font-medium text-muted-foreground">
                Total Submissions
              </p>
              <p className="text-3xl font-bold">{submissions.length}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white">
          <CardContent className="my-auto">
            <div className="text-center">
              <p className="text-sm font-medium text-muted-foreground">
                Graded
              </p>
              <p className="text-3xl font-bold text-green-600">
                {calculateNumberOfGradedSubmission(submissions)}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white">
          <CardContent className="my-auto">
            <div className="text-center">
              <p className="text-sm font-medium text-muted-foreground">
                Pending
              </p>
              <p className="text-3xl font-bold text-amber-600">
                {calculateNumberOfPendingGradingSubmission(submissions)}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white">
          <CardContent className="my-auto">
            <div className="text-center">
              <p className="text-sm font-medium text-muted-foreground">
                Average Score
              </p>
              <p className="text-3xl font-bold">
                {calculateAverageGrade().toFixed()} %
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-6 bg-white">
        <CardContent className="my-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative w-full">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by student name..."
                className="pl-8"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent className="bg-white">
                {/* <SelectItem value="date-desc">Date (Newest First)</SelectItem>
                                <SelectItem value="date-asc">Date (Oldest First)</SelectItem> */}
                <SelectItem value="name-asc">Name (A-Z)</SelectItem>
                <SelectItem value="name-desc">Name (Z-A)</SelectItem>
                {/* <SelectItem value="score-desc">Score (High to Low)</SelectItem>
                                <SelectItem value="score-asc">Score (Low to High)</SelectItem> */}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="overflow-x-auto bg-white shadow-md rounded-md p-2">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student</TableHead>
              <TableHead>Score</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {submissions.map((submission, i) => (
              <TableRow key={i}>
                <TableCell>
                  <div>
                    <p className="font-medium">
                      {submission.studentId.userId.fullName}
                    </p>
                    {/* <p className="text-sm text-muted-foreground">
                      {submission.student.matricNo}
                    </p> */}
                  </div>
                </TableCell>
                <TableCell>
                  {typeof submission.scoreEarned !== "number" ? (
                    <Badge
                      variant="secondary"
                      className="flex items-center gap-1 w-fit"
                    >
                      <Clock className="h-3 w-3" /> Not Completely Graded
                      (Review)
                    </Badge>
                  ) : (
                    <div className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span>
                          {submission.scoreEarned} / {submission.totalScore}
                        </span>
                        <span>
                          {submission?.totalScore
                            ? Math.round(
                                ((submission.scoreEarned ?? 0) /
                                  submission.totalScore) *
                                  100,
                              )
                            : 0}
                          %
                        </span>
                      </div>
                      <Progress
                        value={
                          submission?.totalScore
                            ? Math.round(
                                ((submission.scoreEarned ?? 0) /
                                  submission.totalScore) *
                                  100,
                              )
                            : 0
                        }
                        className="h-2"
                      />
                    </div>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" size="sm" asChild>
                      <Link
                        href={`/dashboard/assessments/${assessmentId}/submissions/${submission._id}`}
                      >
                        <Eye className="h-4 w-4 mr-1" /> View
                      </Link>
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
