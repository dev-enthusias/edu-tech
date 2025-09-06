"use client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from "@/components/ui/card";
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
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getOneCourse } from "@/functions/Course";
import { getCourseAssessmentTypes } from "@/functions/GradeScheme";
import { getAllStudentByRegisteredCourse } from "@/functions/RegisterCourse";
import {
  getResultsByCourseId,
  publishStudentsResults,
} from "@/functions/StudentResult";
import { getCourseSubmissions } from "@/functions/Submission";
import { Course } from "@/types/Course";
import { AssessmentType } from "@/types/GradeScheme";
import { Question } from "@/types/Question";
import { Student } from "@/types/Student";
import { InputStudentResult, StudentResult } from "@/types/StudentResult";
import { Submission } from "@/types/Submission";
import {
  ArrowRight,
  Clock,
  Download,
  FilePlus,
  Printer,
  Save,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";

export default function ResultDashboard() {
  const { courseId } = useParams();
  const router = useRouter();
  const [course, setCourse] = useState<Course>();
  const [students, setStudents] = useState<Student[]>([]);
  const [questionsArray, setQuestionsArray] = useState<Question[]>([]);
  const [studentsResults, setStudentsResults] = useState<StudentResult[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [assessmentTypes, setAssessmentTypes] = useState<AssessmentType[]>([]);
  const [inputStudentGrades, setInputStudentGrades] = useState<
    InputStudentResult[]
  >([]);

  async function fetchData() {
    if (!courseId) return;
    try {
      await Promise.all([
        getOneCourse(courseId as string).then((course) => setCourse(course)),
        getResultsByCourseId(courseId as string).then((results) =>
          setStudentsResults(results),
        ),
        getCourseAssessmentTypes(courseId as string).then((assessmentTypes) =>
          setAssessmentTypes(assessmentTypes),
        ),
        getAllStudentByRegisteredCourse(courseId as string).then((students) =>
          setStudents(students),
        ),
        getCourseSubmissions(courseId as string).then(
          ({
            submissions,
            question,
          }: {
            submissions: Submission[];
            question: Question[];
          }) => {
            setSubmissions(submissions);
            setQuestionsArray(question);
          },
        ),
      ]);
    } catch (error) {
      toast.error((error as Error).message);
      router.push("/dashboard/results");
    }
  }

  useEffect(() => {
    fetchData();
  }, [courseId]);

  useEffect(() => {
    if (
      !studentsResults ||
      !Array.isArray(studentsResults) ||
      studentsResults.length === 0
    )
      return;

    setInputStudentGrades(
      studentsResults.map((studentResult) => ({
        course: studentResult.course,
        session: studentResult.session._id,
        semester: studentResult.semester._id,
        student: studentResult.student._id,
        blankAssessments: studentResult.blankAssessments || [],
        isPublished: studentResult.isPublished,
        submissions: studentResult.submissions.map((s) => s._id),
      })),
    );
  }, [studentsResults]);

  function getEarnedScoreForAssessmentType(
    studentId: string,
    assessmentTypeId: string,
  ) {
    const filteredSubmissions = submissions.filter(
      (sub) =>
        sub.studentId._id === studentId &&
        sub.assessmentId.assessmentType === assessmentTypeId,
    );

    const studentResult = studentsResults.find(
      (result) => result.student._id === studentId,
    );
    const blankAssessments =
      studentResult?.blankAssessments.filter(
        (assessment) => assessment.assessmentType === assessmentTypeId,
      ) || [];
    const blankAssessmentsTotal = blankAssessments.reduce(
      (total, assessment) => total + assessment.score,
      0,
    );

    const assessmentIds = filteredSubmissions.map(
      (sub) => sub.assessmentId._id,
    );
    const questions = questionsArray.filter((question) =>
      assessmentIds.includes(question.assessmentId),
    );
    const totalScore = questions.reduce(
      (total, question) =>
        total + question.questions.reduce((t, q) => t + q.mark, 0),
      0,
    );
    const totalScoreEarned = filteredSubmissions.reduce(
      (total, sub) => total + (sub.scoreEarned ?? 0),
      0,
    );

    const totalOverallAttainableScore =
      totalScore +
      blankAssessments.reduce((total, assessment) => total + 100, 0);

    const totalAttainedScore = totalScoreEarned + blankAssessmentsTotal;
    return (totalAttainedScore / totalOverallAttainableScore) * 100 || 0;
  }

  function getTotalGradedScore(studentId: string) {
    const studentResult = studentsResults.find(
      (result) => result.student._id === studentId,
    );
    const onlineAssessmentsTotal = assessmentTypes.reduce(
      (total, assessmentType) =>
        total +
        getEarnedScoreForAssessmentType(studentId, assessmentType._id) *
          (assessmentType.score / 100),
      0,
    );

    return onlineAssessmentsTotal;
  }

  async function handleSaveResults() {
    if (inputStudentGrades.length === 0 || !courseId)
      return toast.error("No grade to save, please refresh");
    await publishStudentsResults(inputStudentGrades, courseId as string)
      .then((message) => {
        toast.success(message);
        getResultsByCourseId(courseId as string).then((results) =>
          setStudentsResults(results),
        );
      })
      .catch((error) => toast.error((error as Error).message));
  }

  return (
    <div className="container mx-auto py-6">
      <main className="flex flex-1 flex-col gap-4 md:gap-8 md:p-8">
        <Card className="bg-white">
          <CardContent>
            <CardTitle>{course?.name}</CardTitle>
            <CardDescription>
              <p>
                {course?.code} - {course?.level} level
              </p>
              <div className="flex items-center gap-2">
                {studentsResults.every((res) => res.isPublished) ? (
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
            </CardDescription>
          </CardContent>
        </Card>

        <div className="rounded-md border bg-white shadow">
          <div className="flex items-center justify-between p-4">
            <h2 className="text-xl font-semibold">Student Grades</h2>
            <div className="flex gap-2">
              <Link
                href={`/dashboard/results/${courseId}/add-blank-assessment`}
              >
                <Button variant="outline" size="sm" className="h-8 gap-1">
                  <FilePlus className="h-4 w-4" />
                  <span className="hidden sm:inline">Add Blank Assessment</span>
                </Button>
              </Link>
              <Button variant="outline" size="sm" className="h-8 gap-1">
                <Download className="h-4 w-4" />
                <span className="hidden sm:inline">Export</span>
              </Button>
              <Button variant="outline" size="sm" className="h-8 gap-1">
                <Printer className="h-4 w-4" />
                <span className="hidden sm:inline">Print</span>
              </Button>
            </div>
          </div>
          <div className="relative w-full overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px]">S/N</TableHead>
                  <TableHead>Student Name</TableHead>
                  {assessmentTypes.map((assessmentType, i) => (
                    <TableHead key={i} className="text-center">
                      {assessmentType.name}
                      <div className="text-xs text-muted-foreground">
                        ({assessmentType.score}% of total)
                      </div>
                    </TableHead>
                  ))}
                  <TableHead className="text-center">Total</TableHead>
                  <TableHead className="w-[80px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {students.map((student, i) => {
                  const studentResult = inputStudentGrades.find(
                    (grade) => grade.student === student._id,
                  );
                  if (!studentResult && submissions.length > 0) {
                    setInputStudentGrades([
                      ...inputStudentGrades,
                      {
                        course: courseId as string,
                        blankAssessments: [],
                        isPublished: true,
                        semester: "",
                        session: "",
                        student: student._id,
                        submissions: submissions
                          .filter((sub) => sub.studentId._id === student._id)
                          .map((sub) => sub._id),
                      },
                    ]);
                  }
                  return (
                    <TableRow key={i}>
                      <TableCell>{i + 1}</TableCell>
                      <TableCell className="font-medium">
                        {
                          students.find(
                            (student) => student._id === studentResult?.student,
                          )?.userId.fullName
                        }
                      </TableCell>
                      {assessmentTypes.map((assessmentType, i) => (
                        <TableCell key={i} className="text-center">
                          {studentResult?.student &&
                            getEarnedScoreForAssessmentType(
                              studentResult.student,
                              assessmentType._id,
                            ).toFixed()}
                          %
                        </TableCell>
                      ))}
                      <TableCell className="text-center font-medium">
                        {studentResult?.student &&
                          getTotalGradedScore(studentResult.student).toFixed()}
                        %
                      </TableCell>
                      <TableCell className="text-right">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0"
                            >
                              <ArrowRight className="h-4 w-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="bg-white w-full overflow-auto">
                            <Tabs defaultValue="gradeBreakdown">
                              <TabsList className="w-full bg-gray-100">
                                <TabsTrigger value="gradeBreakdown">
                                  Grade Breakdown
                                </TabsTrigger>
                                <TabsTrigger value="blankAssessments">
                                  Blank Assessments
                                </TabsTrigger>
                              </TabsList>
                              <TabsContent value="blankAssessments">
                                <DialogHeader>
                                  <DialogTitle>Blank Assessments</DialogTitle>
                                  <DialogDescription>
                                    These are assessments that were not done on
                                    the portal.
                                  </DialogDescription>
                                </DialogHeader>
                                <div className="relative w-full overflow-auto mt-4">
                                  <Table className="w-full overflow-auto">
                                    <TableHeader>
                                      <TableRow>
                                        <TableHead>S/N</TableHead>
                                        <TableHead>Assessment Name</TableHead>
                                        <TableHead>Assessment Type</TableHead>
                                        <TableHead className="text-right">
                                          Score
                                        </TableHead>
                                      </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                      {studentResult?.blankAssessments.map(
                                        (assessment, j) => (
                                          <TableRow key={j}>
                                            <TableCell>{j + 1}</TableCell>
                                            <TableCell>
                                              {assessment.name}
                                            </TableCell>
                                            <TableCell>
                                              {assessmentTypes.find(
                                                (type) =>
                                                  type._id ===
                                                  assessment.assessmentType,
                                              )?.name ||
                                                assessment.assessmentType}
                                            </TableCell>
                                            <TableCell className="text-right">
                                              {assessment.score}
                                            </TableCell>
                                          </TableRow>
                                        ),
                                      )}
                                    </TableBody>
                                  </Table>
                                </div>
                              </TabsContent>
                              <TabsContent value="gradeBreakdown">
                                <DialogHeader>
                                  <DialogTitle></DialogTitle>
                                  <DialogDescription></DialogDescription>
                                </DialogHeader>
                                <Tabs
                                  defaultValue={
                                    assessmentTypes.length !== 0
                                      ? assessmentTypes[0].name
                                      : ""
                                  }
                                >
                                  <TabsList className="bg-gray-100 w-full mb-3">
                                    {assessmentTypes.map(
                                      (assessmentType, i) => (
                                        <TabsTrigger
                                          key={i}
                                          value={assessmentType.name}
                                          className="block"
                                        >
                                          <p>{assessmentType.name}</p>
                                          <span className="text-gray-600">
                                            {assessmentType.score}% of total
                                          </span>
                                        </TabsTrigger>
                                      ),
                                    )}
                                  </TabsList>

                                  {assessmentTypes.map((assessmentType, i) => (
                                    <TabsContent
                                      key={i}
                                      value={assessmentType.name}
                                    >
                                      <div className="relative w-full overflow-auto">
                                        <Table>
                                          <TableHeader>
                                            <TableRow>
                                              <TableHead className="w-[50px]">
                                                S/N
                                              </TableHead>
                                              <TableHead>
                                                Assessment Name
                                              </TableHead>
                                              <TableHead className="text-right">
                                                Score
                                              </TableHead>
                                            </TableRow>
                                          </TableHeader>
                                          <TableBody>
                                            {studentResult?.submissions
                                              .filter((subId) => {
                                                const submission =
                                                  submissions.find(
                                                    (s) => s._id === subId,
                                                  );
                                                return (
                                                  submission &&
                                                  submission.assessmentId
                                                    .assessmentType ===
                                                    assessmentType._id
                                                );
                                              })
                                              .map((submission, j) => {
                                                return (
                                                  <TableRow key={j}>
                                                    <TableCell>
                                                      {j + 1}
                                                    </TableCell>
                                                    <TableCell>
                                                      {
                                                        submissions.find(
                                                          (s) =>
                                                            s._id ===
                                                            submission,
                                                        )?.assessmentId
                                                          .assessmentName
                                                      }
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                      {typeof submissions.find(
                                                        (s) =>
                                                          s._id === submission,
                                                      )?.scoreEarned !==
                                                      "number" ? (
                                                        <Badge
                                                          variant="secondary"
                                                          className="flex items-center gap-1 w-fit"
                                                        >
                                                          <Clock className="h-3 w-3" />{" "}
                                                          Not Completely Graded
                                                          (
                                                          <Link
                                                            href={`/dashboard/assessments/${
                                                              submissions.find(
                                                                (s) =>
                                                                  s._id ===
                                                                  submission,
                                                              )?.assessmentId
                                                                ._id
                                                            }/submissions/${submission}`}
                                                          >
                                                            Review
                                                          </Link>
                                                          )
                                                        </Badge>
                                                      ) : (
                                                        <div className="space-y-1">
                                                          <div className="flex justify-between text-sm">
                                                            <span>
                                                              {
                                                                submissions.find(
                                                                  (s) =>
                                                                    s._id ===
                                                                    submission,
                                                                )?.scoreEarned
                                                              }{" "}
                                                              /{" "}
                                                              {
                                                                submissions.find(
                                                                  (s) =>
                                                                    s._id ===
                                                                    submission,
                                                                )?.totalScore
                                                              }
                                                            </span>
                                                            <span>
                                                              {submissions.find(
                                                                (s) =>
                                                                  s._id ===
                                                                  submission,
                                                              )?.totalScore
                                                                ? Math.round(
                                                                    ((submissions.find(
                                                                      (s) =>
                                                                        s._id ===
                                                                        submission,
                                                                    )
                                                                      ?.scoreEarned ??
                                                                      0) /
                                                                      (submissions.find(
                                                                        (s) =>
                                                                          s._id ===
                                                                          submission,
                                                                      )
                                                                        ?.totalScore ??
                                                                        0)) *
                                                                      100,
                                                                  )
                                                                : 0}
                                                              %
                                                            </span>
                                                          </div>
                                                          <Progress
                                                            value={
                                                              submissions.find(
                                                                (s) =>
                                                                  s._id ===
                                                                  submission,
                                                              )?.totalScore
                                                                ? Math.round(
                                                                    ((submissions.find(
                                                                      (s) =>
                                                                        s._id ===
                                                                        submission,
                                                                    )
                                                                      ?.scoreEarned ??
                                                                      0) /
                                                                      (submissions.find(
                                                                        (s) =>
                                                                          s._id ===
                                                                          submission,
                                                                      )
                                                                        ?.totalScore ??
                                                                        0)) *
                                                                      100,
                                                                  )
                                                                : 0
                                                            }
                                                            className="h-2"
                                                          />
                                                        </div>
                                                      )}
                                                    </TableCell>
                                                  </TableRow>
                                                );
                                              })}
                                            <TableRow>
                                              <TableCell
                                                colSpan={3}
                                                className="text-right"
                                              >
                                                {(() => {
                                                  const subs =
                                                    studentResult?.submissions.filter(
                                                      (subId) => {
                                                        const submission =
                                                          submissions.find(
                                                            (s) =>
                                                              s._id === subId,
                                                          );
                                                        return (
                                                          submission &&
                                                          submission
                                                            .assessmentId
                                                            .assessmentType ===
                                                            assessmentType._id
                                                        );
                                                      },
                                                    );
                                                  return (
                                                    <>
                                                      {(
                                                        ((subs?.reduce(
                                                          (total, sub) =>
                                                            total +
                                                            (submissions.find(
                                                              (s) =>
                                                                s._id === sub,
                                                            )?.scoreEarned ??
                                                              0),
                                                          0,
                                                        ) ?? 0) /
                                                          (subs?.reduce(
                                                            (total, sub) =>
                                                              total +
                                                              (submissions.find(
                                                                (s) =>
                                                                  s._id === sub,
                                                              )?.totalScore ??
                                                                0),
                                                            0,
                                                          ) ?? 0)) *
                                                          100 || 0
                                                      ).toFixed()}
                                                    </>
                                                  );
                                                })()}
                                                %
                                              </TableCell>
                                            </TableRow>
                                          </TableBody>
                                        </Table>
                                      </div>
                                    </TabsContent>
                                  ))}
                                </Tabs>
                              </TabsContent>
                            </Tabs>
                          </DialogContent>
                        </Dialog>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </div>
        {studentsResults &&
          Array.isArray(studentsResults) &&
          studentsResults.length !== 0 &&
          studentsResults.some((res) => !res.isPublished) && (
            <Card className="bg-white">
              <CardContent>
                <CardTitle></CardTitle>
                <CardDescription className="text-right">
                  <Button onClick={handleSaveResults}>
                    <Save /> Publish Results
                  </Button>
                </CardDescription>
              </CardContent>
            </Card>
          )}
      </main>
    </div>
  );
}
