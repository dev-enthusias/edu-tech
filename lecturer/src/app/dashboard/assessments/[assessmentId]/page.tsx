"use client";
import ImageZoom from "@/components/image-zoom";
import IKUploadImage from "@/components/imagekit/upload";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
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
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  editAssessment as EditAssessment,
  getOneAssessment,
  publishAssessment,
} from "@/functions/Assessment";
import { getLecturerCourses } from "@/functions/Course";
import { getAllDepartments } from "@/functions/Department";
import { getCourseAssessmentTypes } from "@/functions/GradeScheme";
import { getAssessmentQuestions } from "@/functions/Question";
import { getAllStudentByRegisteredCourse } from "@/functions/RegisterCourse";
import { getAllAssessmentSubmissions } from "@/functions/Submission";
import { formatDate } from "@/lib/utils";
import { Assessment, InputAssessment } from "@/types/Assessment";
import { Course } from "@/types/Course";
import { Department } from "@/types/Department";
import { AssessmentType } from "@/types/GradeScheme";
import { InputQuestion, Question } from "@/types/Question";
import { Student } from "@/types/Student";
import { Submission } from "@/types/Submission";
import {
  ArrowLeft,
  Calendar,
  Check,
  Clock,
  Download,
  Edit,
  Eye,
  FileText,
  Plus,
  Upload,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function AssessmentPage() {
  const { assessmentId } = useParams();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [questionsArray, setQuestionsArray] = useState<Question>();
  const [assessment, setAssessment] = useState<Assessment>();
  const [activeTab, setActiveTab] = useState("overview");
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [departments, setDepartments] = useState<Department[]>([]);
  const [assessmentTypes, setAssessmentTypes] = useState<AssessmentType[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [editAssessment, setEditAssessment] = useState<InputAssessment>({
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

  async function fetchData() {
    if (typeof assessmentId !== "string") return;
    try {
      await Promise.all([
        getOneAssessment(assessmentId).then((assessment) => {
          setAssessment(assessment);
          setEditAssessment({
            ...assessment,
            assessmentType: assessment.assessmentType._id,
            course: assessment.course._id,
            submissionDeadline: assessment.submissionDeadline,
          });
          setSelectedDepartment(assessment.course.departmentId);
        }),
        getAssessmentQuestions(assessmentId).then((question) => {
          setQuestionsArray(question);
          setQuestions(question.questions);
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

  useEffect(() => {
    async function fetchData() {
      await Promise.all([
        getAllDepartments()
          .then((departments) => setDepartments(departments))
          .catch((error) => toast.error((error as Error).message)),
        getLecturerCourses()
          .then((courses) => setCourses(courses))
          .catch((error) => toast.error((error as Error).message)),
      ]);
    }
    fetchData();
  }, []);

  useEffect(() => {
    if (!editAssessment.course) return;
    getCourseAssessmentTypes(editAssessment.course)
      .then((assessmentTypes) => setAssessmentTypes(assessmentTypes))
      .catch((error) => toast.error((error as Error).message));
  }, [editAssessment.course]);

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
    if (typeof assessmentId !== "string" || !assessmentId || !questionsArray)
      return;
    try {
      await EditAssessment(
        assessmentId,
        editAssessment,
        questionsArray._id,
        questions,
      ).then((message) => {
        fetchData();
        toast.success(message);
        setOpen(false);
      });
    } catch (error) {
      toast.error((error as Error).message);
    }
  }

  const objectiveQuestions =
    questionsArray?.questions.filter((q) => q.questionType === "Objective") ||
    [];
  const theoryQuestions =
    questionsArray?.questions.filter((q) => q.questionType === "Theory") || [];
  const totalMarks =
    questionsArray?.questions.reduce((total: number, question: any) => {
      if (question && typeof question.mark === "number")
        return total + question.mark;
      return total;
    }, 0) || 0;

  const isDeadlinePast = (dateString: Date | string) => {
    const deadline = new Date(dateString);
    const now = new Date();
    return deadline < now;
  };

  const handlePublish = async () => {
    if (typeof assessmentId !== "string") return;
    try {
      await publishAssessment(assessmentId).then((message) => {
        fetchData();
        toast.success(message);
        setOpen(false);
      });
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  return (
    <div className="container mx-auto">
      <div className="bg-white border-b px-4 py-4 lg:px-6 rounded-md">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" className="p-2" asChild>
            <Link href="/dashboard/assessments">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div className="flex-1">
            <h1 className="text-xl lg:text-2xl font-bold text-gray-900">
              {assessment?.assessmentName}
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              {assessment?.course.name}
            </p>
          </div>
          {!assessment?.isPublished && (
            <div className="flex gap-3">
              <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="hidden sm:flex"
                  >
                    <Edit className="h-4 w-4" />
                    Edit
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
                          <Label htmlFor="assessmentName">
                            Assessment Name
                          </Label>
                          <Input
                            id="assessmentName"
                            placeholder="e.g. First Assignment, Test, Examination, etc."
                            value={editAssessment.assessmentName}
                            onChange={(e) =>
                              setEditAssessment({
                                ...editAssessment,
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
                            value={editAssessment.course}
                            onValueChange={(course) =>
                              setEditAssessment({
                                ...editAssessment,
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
                          <Label htmlFor="assessmentType">
                            Assessment Type
                          </Label>
                          <Select
                            value={editAssessment.assessmentType}
                            onValueChange={(assessmentType) =>
                              setEditAssessment({
                                ...editAssessment,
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
                                  {assessmentType.name} ({assessmentType.score}%
                                  of total student grade)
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
                            value={editAssessment.submissionDeadline.slice(
                              0,
                              16,
                            )}
                            onChange={(e) =>
                              setEditAssessment({
                                ...editAssessment,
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
                            checked={editAssessment.isTimed}
                            onCheckedChange={(isTimed) =>
                              setEditAssessment({ ...editAssessment, isTimed })
                            }
                          />
                        </div>

                        {editAssessment.isTimed && (
                          <div className="space-y-2">
                            <Label htmlFor="secondPerQuestion">
                              Seconds Per Question
                            </Label>
                            <Input
                              id="secondPerQuestion"
                              type="number"
                              placeholder="3"
                              value={editAssessment.secondPerQuestion}
                              onChange={(e) =>
                                setEditAssessment({
                                  ...editAssessment,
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
                                  <SelectItem value="Objective">
                                    Objective
                                  </SelectItem>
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
                                        <Button
                                          className="mx-auto mb-2"
                                          asChild
                                        >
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
                                          const updatedQuestions = [
                                            ...questions,
                                          ];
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
                      <Button
                        type="button"
                        onClick={handleSubmit}
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        Update Assessment
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
              <Dialog>
                <DialogTrigger asChild>
                  <Button size="sm">
                    <Upload className="h-4 w-4" />
                    Publish
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-white">
                  <DialogHeader>
                    <DialogTitle>Are you absolutely sure?</DialogTitle>
                    <DialogDescription>
                      Once published, this action cannot be undone, and the
                      assessment will no longer be editable. Publishing will
                      make the assessment visible and accessible to students.
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter>
                    <DialogClose>Cancel</DialogClose>
                    <DialogClose asChild>
                      <Button size="sm" onClick={handlePublish}>
                        Publish
                      </Button>
                    </DialogClose>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          )}
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 lg:px-6">
        <div className="grid lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3">
            <Tabs
              value={activeTab}
              onValueChange={setActiveTab}
              className="w-full"
            >
              <TabsList className="grid w-full grid-cols-2 bg-white">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="questions">Questions</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="mt-6">
                <Card className="bg-white">
                  <CardHeader>
                    <CardTitle>Assessment Details</CardTitle>
                    <p className="text-sm text-gray-500">
                      Created on{" "}
                      {formatDate(assessment?.createdAt || new Date())}
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid sm:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div>
                          <p className="text-sm font-medium text-gray-500">
                            Type
                          </p>
                          <p className="text-base">
                            {assessment?.assessmentType.name}
                            <span className="text-sm m-2">
                              ({assessment?.assessmentType.score}% of student
                              grade)
                            </span>
                          </p>
                        </div>
                        <div className="text-base">
                          {assessment?.isPublished ? (
                            <div className="flex items-center gap-2">
                              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                              <span className="text-sm">Published</span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                              <span className="text-sm">Not Published</span>
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-500">
                            Deadline
                          </p>
                          <div className="flex items-center gap-2">
                            <p className="text-base">
                              {formatDate(
                                assessment?.submissionDeadline || new Date(),
                              )}
                            </p>
                            {isDeadlinePast(
                              assessment?.submissionDeadline || new Date(),
                            ) ? (
                              <Badge
                                variant="secondary"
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
                          </div>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-500">
                            Total Marks
                          </p>
                          <p className="text-base">{totalMarks}</p>
                        </div>
                      </div>
                      <div className="space-y-4">
                        <div>
                          <p className="text-sm font-medium text-gray-500">
                            Course
                          </p>
                          <p className="text-base">{assessment?.course.name}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-500">
                            Total Questions
                          </p>
                          <p className="text-base">
                            {questionsArray?.questions.length}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-500">
                            Timed Assessment
                          </p>
                          <p className="text-base">
                            {assessment?.isTimed ? "Yes" : "No"}{" "}
                            {assessment?.isTimed &&
                              `(${assessment?.secondPerQuestion} seconds per question)`}
                          </p>
                        </div>
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <p className="text-sm font-medium text-gray-500 mb-3">
                        Question Types
                      </p>
                      <div className="flex gap-4">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                          <span className="text-sm">
                            Objective: {objectiveQuestions.length}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                          <span className="text-sm">
                            Theory: {theoryQuestions.length}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="questions" className="mt-6">
                <div className="space-y-6">
                  {questionsArray?.questions.map((question, i) => (
                    <Card key={i} className="bg-white">
                      <CardHeader className="pb-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="font-semibold">
                                Question {i + 1}
                              </h3>
                              <Badge
                                variant={
                                  question.questionType === "Objective"
                                    ? "default"
                                    : "secondary"
                                }
                              >
                                {question.questionType}
                              </Badge>
                            </div>
                            <p className="text-gray-700">
                              {question.questionText}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-sm text-gray-500">
                          <span>Mark: {question.mark}</span>
                        </div>
                      </CardHeader>

                      <CardContent>
                        {question.file &&
                          question.file.fileType &&
                          question.file.url && (
                            <div className="mt-3">
                              <p className="text-sm font-medium text-gray-600 mb-2">
                                Attachment:
                              </p>
                              {question.file.fileType === "image" ? (
                                <ImageZoom
                                  imageUrl={question.file.url}
                                  alt={`Question ${i + 1}`}
                                >
                                  <Image
                                    src={question.file.url}
                                    alt={`Question ${i + 1}`}
                                    width={150}
                                    height={150}
                                    className="object-cover hover:scale-105 transition-transform duration-200"
                                  />
                                </ImageZoom>
                              ) : (
                                <div className="flex items-center gap-3 p-3 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="p-2"
                                    asChild
                                  >
                                    <Link
                                      href={question.file.url}
                                      target="_blank"
                                    >
                                      <FileText className="h-5 w-5 text-gray-500" />
                                      <div className="flex-1">
                                        <p className="text-sm font-medium text-gray-700">
                                          Question {i + 1} File/Doc
                                        </p>
                                      </div>
                                      <Download className="h-4 w-4 ml-auto" />
                                    </Link>
                                  </Button>
                                </div>
                              )}
                            </div>
                          )}

                        {question.questionType === "Objective" && (
                          <div className="space-y-2">
                            <p className="text-sm font-medium text-gray-600 mb-3">
                              Answers
                            </p>

                            <div className="p-3 rounded-lg border bg-green-50 border-green-200 text-green-800">
                              <div className="flex items-center gap-2">
                                <Check className="h-4 w-4 text-green-600" />
                                <span>{question.correctAnswer}</span>
                              </div>
                            </div>

                            {question.wrongAnswers.map((answer, i) => (
                              <div
                                key={i}
                                className="p-3 rounded-lg border bg-red-50 border-red-200 text-red-700"
                              >
                                <div className="flex items-center gap-2">
                                  <span>{answer}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {question.questionType === "Theory" && (
                          <div className="space-y-3">
                            <p className="text-sm font-medium text-gray-600">
                              Sample Answer:
                            </p>
                            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                              <p className="text-sm text-blue-800">
                                A is for Apple, B is for Ball...
                              </p>
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </div>

          <div className="lg:col-span-1">
            <Card className="sticky top-6 bg-white">
              <CardHeader>
                <CardTitle className="text-lg">Submission Statistics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="text-center">
                  <p className="text-sm text-gray-500 mb-1">Total Students</p>
                  <p className="text-3xl font-bold">{students.length}</p>
                </div>

                <div className="text-center">
                  <p className="text-sm text-gray-500 mb-1">Submissions</p>
                  <div className="flex items-center justify-center gap-2">
                    <p className="text-3xl font-bold">{submissions.length}</p>
                    <span className="text-sm text-gray-500">
                      ({(submissions.length / students.length) * 100}%)
                    </span>
                  </div>
                </div>

                <div className="text-center">
                  <p className="text-sm text-gray-500 mb-1">Graded</p>
                  <p className="text-3xl font-bold">
                    {submissions.reduce(
                      (total, submission) =>
                        total +
                        (typeof submission.scoreEarned == "number" ? 1 : 0),
                      0,
                    )}
                  </p>
                </div>

                <div className="text-center">
                  <p className="text-sm text-gray-500 mb-1">Pending</p>
                  <p className="text-3xl font-bold">
                    {submissions.reduce(
                      (total, submission) =>
                        total +
                        (typeof submission.scoreEarned !== "number" ? 1 : 0),
                      0,
                    )}
                  </p>
                </div>

                <div className="text-center">
                  <p className="text-sm text-gray-500 mb-1">Average Score</p>
                  <p className="text-3xl font-bold">
                    {(
                      (submissions.reduce(
                        (total, submission) =>
                          total + (submission?.scoreEarned ?? 0),
                        0,
                      ) /
                        submissions.reduce(
                          (total, submission) =>
                            total + (submission?.totalScore ?? 0),
                          0,
                        )) *
                        100 || 0
                    ).toFixed() ?? 0}
                    %
                  </p>
                </div>

                <Button className="w-full" variant="default" asChild>
                  <Link
                    href={`/dashboard/assessments/${assessmentId}/submissions`}
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    View Submissions
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {!assessment?.isPublished && (
        <div className="fixed bottom-4 right-4 flex gap-2 sm:hidden">
          <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
            <Edit className="h-4 w-4" />
          </Button>

          <Dialog>
            <DialogTrigger asChild>
              <Button size="sm">
                <Upload className="h-4 w-4" />
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-white">
              <DialogHeader>
                <DialogTitle>Are you absolutely sure?</DialogTitle>
                <DialogDescription>
                  Once published, this action cannot be undone, and the
                  assessment will no longer be editable. Publishing will make
                  the assessment visible and accessible to students.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose>Cancel</DialogClose>
                <DialogClose asChild>
                  <Button size="sm" onClick={handlePublish}>
                    Publish
                  </Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      )}
    </div>
  );
}
