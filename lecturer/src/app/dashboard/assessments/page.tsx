"use client";

import IKUploadImage from "@/components/imagekit/upload";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { createNewAssessment, getAllAssessments } from "@/functions/Assessment";
import { getLecturerCourses } from "@/functions/Course";
import { getAllDepartments } from "@/functions/Department";
import { getCourseAssessmentTypes } from "@/functions/GradeScheme";
import { formatDate } from "@/lib/utils";
import { Assessment, InputAssessment } from "@/types/Assessment";
import { Course } from "@/types/Course";
import { Department } from "@/types/Department";
import { AssessmentType } from "@/types/GradeScheme";
import { InputQuestion } from "@/types/Question";
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  Clock,
  Edit,
  Eye,
  Hourglass,
  Plus,
  Search,
  Upload,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function AssessmentPage() {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [courseFilter, setCourseFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [departments, setDepartments] = useState<Department[]>([]);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [assessmentTypes, setAssessmentTypes] = useState<AssessmentType[]>([]);
  const [assessment, setAssessment] = useState<InputAssessment>({
    assessmentName: "",
    assessmentType: "",
    course: "",
    submissionDeadline: "",
    secondPerQuestion: 3,
    isTimed: false,
  });
  const [questions, setQuestions] = useState<InputQuestion["questions"]>([
    {
      questionText: "",
      questionType: "Objective",
      mark: 1,
      correctAnswer: "",
      wrongAnswers: ["", "", ""],
    },
  ]);

  useEffect(() => {
    async function fetchData() {
      await Promise.all([
        getAllDepartments()
          .then((departments) => setDepartments(departments))
          .catch((error) => toast.error((error as Error).message)),
        getAllAssessments()
          .then((assessments) => setAssessments(assessments))
          .catch((error) => toast.error((error as Error).message)),
        getLecturerCourses()
          .then((courses) => setCourses(courses))
          .catch((error) => toast.error((error as Error).message)),
      ]);
    }
    fetchData();
  }, []);

  useEffect(() => {
    if (!assessment.course) return;
    getCourseAssessmentTypes(assessment.course)
      .then((assessmentTypes) => setAssessmentTypes(assessmentTypes))
      .catch((error) => toast.error((error as Error).message));
  }, [assessment.course]);

  const removeQuestion = (index: number) => {
    if (questions.length > 1) {
      const updatedQuestions = [...questions];
      updatedQuestions.splice(index, 1);
      setQuestions(updatedQuestions);
    }
  };

  const addQuestion = () => {
    setQuestions([
      ...questions,
      {
        questionText: "",
        questionType: "Objective",
        mark: 1,
        correctAnswer: "",
        wrongAnswers: ["", "", ""],
      },
    ]);
  };

  async function handleSubmit() {
    try {
      await createNewAssessment(assessment, questions).then((message) => {
        getAllAssessments().then((assessments) => setAssessments(assessments));
        toast.success(message);
        setOpen(false);
      });
    } catch (error) {
      toast.error((error as Error).message);
    }
  }

  const isDeadlinePast = (dateString: Date | string) => {
    const deadline = new Date(dateString);
    const now = new Date();
    return deadline < now;
  };

  const filteredAssessment = assessments.filter((assessment) => {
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
    <div className="container mx-auto py-6 md:px-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <div>
          <h1 className="text-xl font-bold">Assessments</h1>
          <p className="text-muted-foreground text-sm my-3">
            Manage your tests, exams, and assignments
          </p>
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4" /> Assessment
            </Button>
          </DialogTrigger>
          <DialogContent className="lg:min-w-4xl max-w-4xl max-h-[90vh] overflow-y-auto bg-gray-100">
            <DialogHeader>
              <DialogTitle>Assessment Details</DialogTitle>
              <DialogDescription>
                Fill in the details for the new assessment.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6 py-4">
              <div className="border rounded-md p-4 bg-white shadow">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="assessmentName">Assessment Name</Label>
                    <Input
                      id="assessmentName"
                      placeholder="e.g. First Assignment, Test, Examination, etc."
                      value={assessment.assessmentName}
                      onChange={(e) =>
                        setAssessment({
                          ...assessment,
                          assessmentName: e.target.value,
                        })
                      }
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="department">Department</Label>
                    <Select
                      value={selectedDepartment}
                      onValueChange={(department) =>
                        setSelectedDepartment(department)
                      }
                    >
                      <SelectTrigger id="department">
                        <SelectValue placeholder="Select Department" />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
                        {departments.map((department, i) => (
                          <SelectItem key={i} value={department._id}>
                            {department.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="course">Course</Label>
                    <Select
                      value={assessment.course}
                      onValueChange={(course) =>
                        setAssessment({
                          ...assessment,
                          course,
                        })
                      }
                    >
                      <SelectTrigger id="course">
                        <SelectValue placeholder="Select course" />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
                        {courses.map((course, i) => (
                          <SelectItem key={i} value={course._id}>
                            {course.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="assessmentType">Assessment Type</Label>
                    <Select
                      value={assessment.assessmentType}
                      onValueChange={(assessmentType) =>
                        setAssessment({
                          ...assessment,
                          assessmentType,
                        })
                      }
                    >
                      <SelectTrigger id="assessmentType">
                        <SelectValue placeholder="Select assessment type" />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
                        {assessmentTypes.map((assessmentType, i) => (
                          <SelectItem key={i} value={assessmentType._id}>
                            {assessmentType.name} ({assessmentType.score}% of
                            total student grade)
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="submissionDeadline">
                      Submission Deadline
                    </Label>
                    <Input
                      id="submissionDeadline"
                      type="datetime-local"
                      value={assessment.submissionDeadline}
                      onChange={(e) =>
                        setAssessment({
                          ...assessment,
                          submissionDeadline: e.target.value,
                        })
                      }
                      required
                    />
                  </div>

                  <div className="flex items-center space-x-2">
                    <Label htmlFor="isTimed">Is Timed Assessment?</Label>
                    <Switch
                      id="isTimed"
                      checked={assessment.isTimed}
                      onCheckedChange={(isTimed) =>
                        setAssessment({ ...assessment, isTimed })
                      }
                    />
                  </div>

                  {assessment.isTimed && (
                    <div className="space-y-2">
                      <Label htmlFor="secondPerQuestion">
                        Seconds Per Question
                      </Label>
                      <Input
                        id="secondPerQuestion"
                        type="number"
                        placeholder="3"
                        value={assessment.secondPerQuestion}
                        onChange={(e) =>
                          setAssessment({
                            ...assessment,
                            secondPerQuestion: Number(e.target.value),
                          })
                        }
                      />
                    </div>
                  )}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-medium mb-4">Questions</h3>

                {questions.map((question, i) => (
                  <div
                    key={i}
                    className="border rounded-md p-4 mb-4 bg-white shadow"
                  >
                    <div className="flex justify-between items-center mb-4">
                      <h4 className="font-medium">Question {i + 1}</h4>
                      {questions.length > 1 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeQuestion(i)}
                          className="text-red-500 hover:text-red-600 hover:bg-red-50"
                        >
                          <X className="h-4 w-4" />
                          <span className="sr-only">Remove</span>
                        </Button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor={`questionText-${i}`}>
                          Question Text
                        </Label>
                        <Textarea
                          id={`questionText-${i}`}
                          placeholder="Enter your question here..."
                          value={question.questionText}
                          onChange={(e) => {
                            const updatedQuestions = [...questions];
                            updatedQuestions[i] = {
                              ...updatedQuestions[i],
                              questionText: e.target.value,
                            };
                            setQuestions(updatedQuestions);
                          }}
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor={`mark-${i}`}>Mark</Label>
                        <Input
                          id={`mark-${i}`}
                          type="number"
                          min="1"
                          value={question.mark}
                          onChange={(e) => {
                            const updatedQuestions = [...questions];
                            updatedQuestions[i] = {
                              ...updatedQuestions[i],
                              mark: Number(e.target.value),
                            };
                            setQuestions(updatedQuestions);
                          }}
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor={`questionType-${i}`}>
                          Question Type
                        </Label>
                        <Select
                          value={question.questionType}
                          onValueChange={(questionType) => {
                            const updatedQuestions = [...questions];
                            updatedQuestions[i] = {
                              ...updatedQuestions[i],
                              questionType: questionType as
                                | "Objective"
                                | "Theory",
                            };
                            setQuestions(updatedQuestions);
                          }}
                        >
                          <SelectTrigger id={`questionType-${i}`}>
                            <SelectValue placeholder="Select question type" />
                          </SelectTrigger>
                          <SelectContent className="bg-white">
                            <SelectItem value="Objective">Objective</SelectItem>
                            <SelectItem value="Theory">Theory</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2 md:col-span-2">
                        <Label>Question File/Doc</Label>
                        <div className="border-2 border-dashed rounded-md p-6 flex flex-col items-center justify-center bg-muted/50">
                          {question.file ? (
                            <div className="w-full">
                              {question.file.fileType === "image" ? (
                                <Image
                                  src={question.file.url}
                                  alt="Question"
                                  width={160}
                                  height={160}
                                  className="max-h-40 mx-auto object-contain mb-2"
                                />
                              ) : (
                                <div className="flex justify-center">
                                  <Button className="mx-auto mb-2" asChild>
                                    <Link
                                      href={question.file.url}
                                      target="_blank"
                                    >
                                      Download File
                                    </Link>
                                  </Button>
                                </div>
                              )}
                              <Button
                                variant="outline"
                                size="sm"
                                className="w-full"
                                onClick={() => {
                                  const updatedQuestions = [...questions];
                                  updatedQuestions[i] = {
                                    ...updatedQuestions[i],
                                    file: undefined,
                                  };
                                  setQuestions(updatedQuestions);
                                }}
                              >
                                Remove File/Doc
                              </Button>
                            </div>
                          ) : (
                            <>
                              <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                              <p className="text-sm text-muted-foreground mb-1">
                                Click to upload or drag and drop
                              </p>
                              <p className="text-xs text-muted-foreground">
                                IMAGES OR DOCUMENTS
                              </p>
                              <Label
                                htmlFor={`file-upload-${i}`}
                                className="mt-2 cursor-pointer"
                              >
                                <IKUploadImage
                                  variant="outline"
                                  size="sm"
                                  type="button"
                                  accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.rtf,.odt"
                                  buttonText="Select File"
                                  setFilePath={(file) => {
                                    const updatedQuestions = [...questions];
                                    updatedQuestions[i] = {
                                      ...updatedQuestions[i],
                                      file,
                                    };
                                    setQuestions(updatedQuestions);
                                  }}
                                />
                              </Label>
                            </>
                          )}
                        </div>
                      </div>

                      {question.questionType === "Objective" && (
                        <>
                          <div className="space-y-2 md:col-span-2">
                            <Label htmlFor={`correctAnswer-${i}`}>
                              Correct Answer
                            </Label>
                            <Input
                              id={`correctAnswer-${i}`}
                              placeholder="Enter the correct answer"
                              value={question.correctAnswer}
                              onChange={(e) => {
                                const updatedQuestions = [...questions];
                                updatedQuestions[i] = {
                                  ...updatedQuestions[i],
                                  correctAnswer: e.target.value,
                                };
                                setQuestions(updatedQuestions);
                              }}
                              required
                            />
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor={`wrongAnswer1-${i}`}>
                              Wrong Answer 1
                            </Label>
                            <Input
                              id={`wrongAnswer1-${i}`}
                              placeholder="Enter wrong answer 1"
                              value={question.wrongAnswers[0] || ""}
                              onChange={(e) => {
                                const updatedQuestions = [...questions];
                                updatedQuestions[i].wrongAnswers[0] =
                                  e.target.value;
                                setQuestions(updatedQuestions);
                              }}
                              required
                            />
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor={`wrongAnswer2-${i}`}>
                              Wrong Answer 2
                            </Label>
                            <Input
                              id={`wrongAnswer2-${i}`}
                              placeholder="Enter wrong answer 2"
                              value={question.wrongAnswers[1] || ""}
                              onChange={(e) => {
                                const updatedQuestions = [...questions];
                                updatedQuestions[i].wrongAnswers[1] =
                                  e.target.value;
                                setQuestions(updatedQuestions);
                              }}
                              required
                            />
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor={`wrongAnswer3-${i}`}>
                              Wrong Answer 3
                            </Label>
                            <Input
                              id={`wrongAnswer3-${i}`}
                              placeholder="Enter wrong answer 3"
                              value={question.wrongAnswers[2] || ""}
                              onChange={(e) => {
                                const updatedQuestions = [...questions];
                                updatedQuestions[i].wrongAnswers[2] =
                                  e.target.value;
                                setQuestions(updatedQuestions);
                              }}
                              required
                            />
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                ))}

                <Button
                  type="button"
                  variant="outline"
                  onClick={addQuestion}
                  className="w-full"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Question
                </Button>
              </div>

              <div className="flex justify-end">
                <Button type="button" onClick={handleSubmit}>
                  Create Assessment
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="bg-white">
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
                {courses.map((course, i) => (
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
                  <TableHead>Added on</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAssessment.length > 0 ? (
                  filteredAssessment.map((assessment, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium">{i + 1}</TableCell>
                      <TableCell>{assessment.assessmentName}</TableCell>
                      <TableCell>{assessment.assessmentType.name}</TableCell>
                      <TableCell>{assessment.course.name}</TableCell>
                      <TableCell className="flex flex-col gap-1">
                        {formatDate(assessment.submissionDeadline)}
                        {isDeadlinePast(assessment.submissionDeadline) ? (
                          <Badge
                            variant="destructive"
                            className="flex items-center gap-1 w-fit bg-red-700 text-white"
                          >
                            <Clock className="h-3 w-3" /> Past
                          </Badge>
                        ) : (
                          <Badge
                            variant="default"
                            className="flex items-center gap-1 w-fit bg-blue-700"
                          >
                            <Calendar className="h-3 w-3" /> Ongoing
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>{formatDate(assessment.createdAt)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {assessment.isPublished ? (
                            <>
                              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                              <span className="text-sm">Published</span>
                            </>
                          ) : (
                            <>
                              <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                              <span className="text-sm">Not Published</span>
                            </>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          className="mr-2"
                          asChild
                        >
                          <Link
                            href={`/dashboard/assessments/${assessment._id}`}
                          >
                            <Eye className="w-4 h-4" /> View
                          </Link>
                        </Button>
                        <Button variant="outline" size="sm" asChild>
                          <Link
                            href={`/dashboard/assessments/${assessment._id}/submissions`}
                          >
                            <BookOpen className="w-4 h-4" /> Submissions
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={10}
                      className="text-center py-6 text-muted-foreground"
                    >
                      No assessment found matching your filters.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
