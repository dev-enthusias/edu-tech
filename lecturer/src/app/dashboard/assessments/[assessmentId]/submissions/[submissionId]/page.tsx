"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  Clock,
  Save,
  User,
  FileText,
  Download,
} from "lucide-react";
import { toast } from "sonner";
import { useUserStore } from "@/lib/userStore";
import { Input } from "@/components/ui/input";
import { Assessment } from "@/types/Assessment";
import { Submission } from "@/types/Submission";
import { getOneSubmission, saveGrade } from "@/functions/Submission";
import { getOneAssessment } from "@/functions/Assessment";
import { getAssessmentQuestions } from "@/functions/Question";
import { Question } from "@/types/Question";
import ImageZoom from "@/components/image-zoom";
import Image from "next/image";

export default function SubmissionDetailPage() {
  const router = useRouter();
  const { assessmentId, submissionId } = useParams();
  const [assessment, setAssessment] = useState<Assessment>();
  const [submission, setSubmission] = useState<Submission>();
  const { user, loadUserFromCookie } = useUserStore();
  const [activeTab, setActiveTab] = useState("all");
  const [questions, setQuestions] = useState<Question["questions"]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [manualGrades, setManualGrades] = useState<
    {
      questionId: string;
      isCorrect: boolean;
      score: number;
    }[]
  >([]);

  useEffect(() => {
    if (!user) loadUserFromCookie();
  }, [user, loadUserFromCookie]);

  async function fetchSubmissionInformation() {
    if (!assessmentId || !submissionId) return;
    try {
      await Promise.all([
        getOneAssessment(assessmentId as string).then(setAssessment),
        getOneSubmission(submissionId as string).then(setSubmission),
        getAssessmentQuestions(assessmentId as string).then((q) =>
          setQuestions(q.questions),
        ),
      ]);
    } catch (error) {
      toast.error((error as Error).message);
      router.push("/dashboard/assessments");
    }
  }

  useEffect(() => {
    fetchSubmissionInformation();
  }, [assessmentId, submissionId]);

  // Automatically mark objective questions
  useEffect(() => {
    if (!submission || questions.length === 0) return;

    const computed = questions
      .filter((q) => q.questionType === "Objective")
      .map((q) => {
        const answer = submission.answers.find((a) => a.questionId === q._id);
        const isCorrect =
          answer?.answerText?.trim() === q.correctAnswer?.trim();
        return { questionId: q._id, isCorrect, score: isCorrect ? q.mark : 0 };
      });

    setManualGrades((prev) => {
      // Remove old objective marks, keep others
      const others = prev.filter(
        (g) =>
          !questions.find(
            (q) => q._id === g.questionId && q.questionType === "Objective",
          ),
      );
      return [...others, ...computed];
    });
  }, [submission, questions]);

  // Load backend grades only if present
  useEffect(() => {
    if (!submission?.answers) return;
    const existing = submission.answers.filter(
      (a) => typeof a.score === "number" && typeof a.isCorrect === "boolean",
    );
    if (existing.length === 0) return;

    const initial = existing.map((a) => ({
      questionId: a.questionId,
      isCorrect: a.isCorrect!,
      score: a.score!,
    }));
    setManualGrades((prev) => {
      // Keep auto objective and add backend others
      const auto = prev.filter((g) =>
        questions.find(
          (q) => q._id === g.questionId && q.questionType === "Objective",
        ),
      );
      const rest = initial.filter(
        (g) => !auto.some((a) => a.questionId === g.questionId),
      );
      return [...auto, ...rest];
    });
  }, [submission?.answers, questions]);

  const handleTheoryGrading = (questionId: string, isCorrect: boolean) => {
    const q = questions.find((q) => q._id === questionId);
    if (!q) return;
    const entry = { questionId, isCorrect, score: isCorrect ? q.mark : 0 };
    setManualGrades((prev) =>
      prev.some((g) => g.questionId === questionId)
        ? prev.map((g) => (g.questionId === questionId ? entry : g))
        : [...prev, entry],
    );
    toast.success(`Marked answer as ${isCorrect ? "Correct" : "Incorrect"}`);
  };

  const getStatusBadge = (isCorrect?: boolean) => {
    if (isCorrect)
      return (
        <Badge
          variant="default"
          className="flex items-center gap-1 w-fit bg-green-500"
        >
          <CheckCircle className="h-3 w-3" /> Correct
        </Badge>
      );
    if (isCorrect === false)
      return (
        <Badge variant="destructive" className="flex items-center gap-1 w-fit">
          <XCircle className="h-3 w-3" /> Incorrect
        </Badge>
      );
    return (
      <Badge variant="secondary" className="flex items-center gap-1 w-fit">
        <Clock className="h-3 w-3" /> Manual
      </Badge>
    );
  };

  const getFilteredQuestions = () => {
    if (activeTab === "all") return questions;
    if (activeTab === "Objective")
      return questions.filter((q) => q.questionType === "Objective");
    if (activeTab === "Theory")
      return questions.filter((q) => q.questionType === "Theory");
    return questions;
  };

  const totalScore =
    submission?.totalScore ?? questions.reduce((t, q) => t + q.mark, 0);
  const earnedScore =
    submission?.scoreEarned ?? manualGrades.reduce((t, g) => t + g.score, 0);
  const scorePercentage =
    totalScore > 0 ? Math.round((earnedScore / totalScore) * 100) : 0;

  const handleSubmitGrade = async () => {
    if (!submissionId) return;
    setIsSubmitting(true);
    try {
      const msg = await saveGrade(submissionId as string, manualGrades);
      toast.success(msg);
      await fetchSubmissionInformation();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto py-6 px-4">
      <div className="flex items-center mb-6">
        <Button variant="ghost" size="sm" asChild className="mr-4">
          <Link href={`/dashboard/assessments/${assessmentId}/submissions`}>
            <ArrowLeft className="h-4 w-4 " />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold">{assessment?.assessmentName}</h1>
          <p className="text-muted-foreground">Student Submission</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <Card className="bg-white">
          <CardHeader>
            <CardTitle>Student Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-center gap-4">
                <div className="bg-muted rounded-full p-3">
                  <User className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-medium">
                    {submission?.studentId.userId.fullName}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {submission?.studentId.userId.email}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 bg-white">
          <CardHeader>
            <CardTitle>Submission Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-medium text-muted-foreground">
                  Score
                </h3>
                <div className="space-y-1 mt-1">
                  <div className="flex justify-between">
                    <span className="text-2xl font-bold">
                      {earnedScore} / {totalScore}
                    </span>
                    <span className="text-2xl font-bold">
                      {scorePercentage}%
                    </span>
                  </div>
                  <Progress value={scorePercentage} className="h-2" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-6 bg-white">
        <CardHeader>
          <CardTitle>Answers & Grading</CardTitle>
          <CardDescription>
            Review the student's answers and provide suitable grades
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="w-full"
          >
            <TabsList className="grid w-full grid-cols-3 mb-6 bg-white border">
              <TabsTrigger value="all">All Questions</TabsTrigger>
              <TabsTrigger value="Objective">Objective</TabsTrigger>
              <TabsTrigger value="Theory">Theory</TabsTrigger>
            </TabsList>

            <div className="space-y-6">
              {getFilteredQuestions().map((question, i) => {
                const answer = submission?.answers.find(
                  (ans) => ans.questionId === question._id,
                );
                const isObjective = question.questionType === "Objective";
                const isTheory = question.questionType === "Theory";
                return (
                  <Card key={i} className="border border-gray-200 bg-white">
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-center">
                        <CardTitle className="text-base">
                          Question {i + 1}
                        </CardTitle>
                        <Badge>{question.questionType}</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <h3 className="text-sm font-medium text-muted-foreground">
                          Question
                        </h3>
                        <p className="mt-1">{question.questionText}</p>
                      </div>

                      {question?.file && (
                        <div className="w-full">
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
                            <div className="flex justify-center">
                              <Button className="mx-auto mb-2" asChild>
                                <Link href={question.file.url} target="_blank">
                                  Download File
                                </Link>
                              </Button>
                            </div>
                          )}
                        </div>
                      )}

                      {isObjective && question.correctAnswer && (
                        <div>
                          <h3 className="text-sm font-medium text-muted-foreground">
                            Correct Answer
                          </h3>
                          <p className="mt-1 font-medium">
                            {question.correctAnswer}
                          </p>
                        </div>
                      )}

                      <Separator />

                      <div>
                        <h3 className="text-sm font-medium text-muted-foreground">
                          Student's Answer
                        </h3>
                        {(() => {
                          // console.log("manualGrades", manualGrades);
                          return <></>;
                        })()}
                        <div
                          className={`mt-1 p-3 rounded-md ${
                            question.questionType === "Objective" &&
                            (manualGrades.find(
                              (grade) => grade.questionId === question._id,
                            )?.isCorrect
                              ? "bg-green-100"
                              : "bg-red-100")
                          } border border-gray-200`}
                        >
                          {answer?.answerText.split("\n").map((line, idx) => (
                            <React.Fragment key={idx}>
                              {line}
                              <br />
                            </React.Fragment>
                          )) || "No answer provided"}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <h3 className="text-sm font-medium text-muted-foreground">
                            Maximum Mark
                          </h3>
                          <p className="mt-1">{question.mark}</p>
                        </div>

                        {isTheory && (
                          <div>
                            <h3 className="text-sm font-medium text-muted-foreground">
                              Mark
                            </h3>
                            <div className="flex gap-2">
                              <Button
                                variant="outline"
                                onClick={() => {
                                  handleTheoryGrading(question._id, true);
                                }}
                                className={
                                  manualGrades.find(
                                    (q) => q.questionId === question._id,
                                  )?.isCorrect
                                    ? "bg-green-500 text-white"
                                    : ""
                                }
                              >
                                This is Correct
                              </Button>
                              <Button
                                variant="outline"
                                onClick={() => {
                                  handleTheoryGrading(question._id, false);
                                }}
                                className={
                                  manualGrades.find(
                                    (q) => q.questionId === question._id,
                                  )?.isCorrect === false
                                    ? "bg-red-500 text-white"
                                    : ""
                                }
                              >
                                This is Wrong
                              </Button>
                            </div>
                          </div>
                        )}
                        {typeof manualGrades.find(
                          (grade) => grade.questionId === question._id,
                        )?.isCorrect === "boolean" && (
                          <div className="flex flex-col items-end">
                            <h3 className="text-sm font-medium text-muted-foreground">
                              Status
                            </h3>
                            <div className="mt-1">
                              {getStatusBadge(
                                manualGrades.find(
                                  (grade) => grade.questionId === question._id,
                                )?.isCorrect,
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                      {question.questionType === "Theory" && (
                        <div>
                          <h3 className="text-sm font-medium text-muted-foreground">
                            Custom Score
                          </h3>
                          <Input
                            type="number"
                            min={0}
                            placeholder="Provide score on this answer..."
                            className="mt-1"
                            value={
                              manualGrades.find(
                                (g) => g.questionId === question._id,
                              )?.score ?? 0
                            }
                            onChange={(e) => {
                              const newScore = Number(e.target.value);
                              setManualGrades((prev) => {
                                const exists = prev.some(
                                  (g) => g.questionId === question._id,
                                );
                                const updatedEntry = {
                                  questionId: question._id,
                                  isCorrect: newScore === 0,
                                  score: newScore,
                                };
                                if (exists) {
                                  return prev.map((g) =>
                                    g.questionId === question._id
                                      ? updatedEntry
                                      : g,
                                  );
                                } else {
                                  return [...prev, updatedEntry];
                                }
                              });
                            }}
                          />
                        </div>
                      )}

                      {answer?.file && (
                        <div className="w-full">
                          {answer.file.fileType === "image" ? (
                            <ImageZoom
                              imageUrl={answer.file.url}
                              alt={`Question ${i + 1}`}
                            >
                              <Image
                                src={answer.file.url}
                                alt="Answer"
                                width={150}
                                height={150}
                                className="object-cover hover:scale-105 transition-transform duration-200"
                              />
                            </ImageZoom>
                          ) : (
                            <div className="flex justify-center">
                              <Button className="mx-auto mb-2" asChild>
                                <Link href={answer.file.url} target="_blank">
                                  Download File
                                </Link>
                              </Button>
                            </div>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </Tabs>
        </CardContent>
      </Card>

      <Card className="bg-white">
        <CardHeader className="flex flex-row justify-end items-center gap-4">
          <Button variant="outline" asChild>
            <Link href={`/dashboard/assessments/${assessmentId}/submissions`}>
              Cancel
            </Link>
          </Button>
          <Button disabled={isSubmitting} onClick={handleSubmitGrade}>
            <Save className="mr-2 h-4 w-4" />
            {isSubmitting ? "Saving..." : "Save Grading"}
          </Button>
        </CardHeader>
      </Card>
    </div>
  );
}
