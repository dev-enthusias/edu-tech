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
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import { getResultsByStudent } from "@/functions/StudentResult";
import { useUserStore } from "@/lib/userStore";
import { Course } from "@/types/Course";
import { AssessmentType } from "@/types/GradeScheme";
import { Question } from "@/types/Question";
import { StudentResult } from "@/types/StudentResult";
import { Submission } from "@/types/Submission";
import { ArrowRight, Clock, Download, Printer } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";

export default function ResultDashboard() {
  const router = useRouter();
  const { user, loadUserFromCookie } = useUserStore();
  const [questionsArray, setQuestionsArray] = useState<Question[]>([]);
  const [results, setResults] = useState<StudentResult[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [assessmentTypes, setAssessmentTypes] = useState<
    {
      course: Course;
      assessmentTypes: AssessmentType[];
    }[]
  >([]);

  useEffect(() => {
    if (!user) loadUserFromCookie();
  }, [user, loadUserFromCookie]);

  async function fetchData() {
    if (!user?._id) return;
    try {
      await Promise.all([
        getResultsByStudent(user._id).then(
          ({ results, submissions, assessmentTypes, questionArray }) => {
            setResults(results);
            setSubmissions(submissions);
            setAssessmentTypes(assessmentTypes);
            setQuestionsArray(questionArray);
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
  }, [user?._id]);

  function getEarnedScoreForAssessmentType(
    courseId: string,
    assessmentTypeId: string,
  ) {
    const filteredSubmissions = submissions.filter(
      (sub) =>
        sub.assessmentId.course._id === courseId &&
        sub.assessmentId.assessmentType._id === assessmentTypeId,
    );

    const result = results.find((res) => res.course._id === courseId);
    const blankAssessments =
      result?.blankAssessments.filter(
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

  function getTotalGradedScore(courseId: string) {
    const scheme = assessmentTypes.find(
      (type) => type.course._id.toString() === courseId,
    );
    if (!scheme) {
      toast.error("An error occured while calculating grade");
      return 0;
    }

    const onlineAssessmentsTotal = scheme.assessmentTypes.reduce(
      (total, at) =>
        total +
        getEarnedScoreForAssessmentType(courseId, at._id) * (at.score / 100),
      0,
    );

    return onlineAssessmentsTotal;
  }

  return (
    <div className="container mx-auto py-6 px-4">
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <Card className="bg-white">
          <CardContent>
            <CardTitle>{user?.userId.fullName}</CardTitle>
            <CardDescription>
              {user?.department.name} - {user?.level} level
            </CardDescription>
          </CardContent>
        </Card>

        <div className="rounded-md border bg-white shadow">
          <div className="flex items-center justify-between p-4">
            <h2 className="text-xl font-semibold">My Grades</h2>
            <div className="flex gap-2">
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
                  <TableHead>Course</TableHead>
                  <TableHead className="text-center">Total</TableHead>
                  <TableHead className="w-[80px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {results.map((result, i) => (
                  <TableRow key={i}>
                    <TableCell>{i + 1}</TableCell>
                    <TableCell className="font-medium">
                      {result.course.name}
                    </TableCell>
                    <TableCell className="text-center font-medium">
                      {getTotalGradedScore(result.course._id).toFixed()}%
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
                        <DialogContent className="bg-white">
                          <DialogHeader>
                            <DialogTitle>Grade Breakdown</DialogTitle>
                            <DialogDescription></DialogDescription>
                          </DialogHeader>
                          <Tabs defaultValue="gradeBreakdown">
                            <TabsList className="w-full bg-white">
                              <TabsTrigger value="gradeBreakdown">
                                Grade Breakdown
                              </TabsTrigger>
                              <TabsTrigger value="blankAssessments">
                                Blank Assessments
                              </TabsTrigger>
                            </TabsList>
                            <TabsContent value="blankAssessments">
                              <div className="relative w-full overflow-auto mt-4">
                                <Table>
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
                                    {result.blankAssessments.map(
                                      (assessment, j) => (
                                        <TableRow key={j}>
                                          <TableCell>{j + 1}</TableCell>
                                          <TableCell>
                                            {assessment.name}
                                          </TableCell>
                                          <TableCell>
                                            {assessment.assessmentType}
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
                              {(() => {
                                const scheme = assessmentTypes.find(
                                  (type) =>
                                    type.course._id.toString() ===
                                    result.course._id,
                                );
                                if (!scheme) return <></>;
                                return (
                                  <Tabs
                                    defaultValue={
                                      scheme.assessmentTypes.length !== 0
                                        ? scheme.assessmentTypes[0].name
                                        : ""
                                    }
                                  >
                                    <TabsList className="bg-white w-full mb-3">
                                      {scheme.assessmentTypes.map(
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

                                    {scheme.assessmentTypes.map(
                                      (assessmentType, i) => (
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
                                                {result?.submissions
                                                  .filter(
                                                    (subId) =>
                                                      subId.assessmentId
                                                        .assessmentType._id ===
                                                      assessmentType._id,
                                                  )
                                                  .map((submission, j) => {
                                                    return (
                                                      <TableRow key={j}>
                                                        <TableCell>
                                                          {j + 1}
                                                        </TableCell>
                                                        <TableCell>
                                                          {
                                                            submission
                                                              .assessmentId
                                                              .assessmentName
                                                          }
                                                        </TableCell>
                                                        <TableCell className="text-right">
                                                          {typeof submission.scoreEarned !==
                                                          "number" ? (
                                                            <Badge
                                                              variant="secondary"
                                                              className="flex items-center gap-1 w-fit"
                                                            >
                                                              <Clock className="h-3 w-3" />{" "}
                                                              Not Completely
                                                              Graded (Please
                                                              Check Back Later)
                                                            </Badge>
                                                          ) : (
                                                            <div className="space-y-1">
                                                              <div className="flex justify-between text-sm">
                                                                <span>
                                                                  {
                                                                    submission.scoreEarned
                                                                  }{" "}
                                                                  /{" "}
                                                                  {
                                                                    submission.totalScore
                                                                  }
                                                                </span>
                                                                <span>
                                                                  {submission.totalScore
                                                                    ? Math.round(
                                                                        ((submission.scoreEarned ??
                                                                          0) /
                                                                          (submission.totalScore ??
                                                                            0)) *
                                                                          100,
                                                                      )
                                                                    : 0}
                                                                  %
                                                                </span>
                                                              </div>
                                                              <Progress
                                                                value={
                                                                  submission.totalScore
                                                                    ? Math.round(
                                                                        ((submission.scoreEarned ??
                                                                          0) /
                                                                          (submission.totalScore ??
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
                                                        result.submissions.filter(
                                                          (subId) => {
                                                            return (
                                                              subId.assessmentId
                                                                .assessmentType
                                                                ._id ===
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
                                                                    s._id ===
                                                                    sub._id,
                                                                )
                                                                  ?.scoreEarned ??
                                                                  0),
                                                              0,
                                                            ) ?? 0) /
                                                              (subs?.reduce(
                                                                (total, sub) =>
                                                                  total +
                                                                  (submissions.find(
                                                                    (s) =>
                                                                      s._id ===
                                                                      sub._id,
                                                                  )
                                                                    ?.totalScore ??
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
                                      ),
                                    )}
                                  </Tabs>
                                );
                              })()}
                            </TabsContent>
                          </Tabs>
                        </DialogContent>
                      </Dialog>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </main>
    </div>
  );
}
