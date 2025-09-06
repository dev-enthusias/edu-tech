"use client";
import React, { useState, useEffect } from "react";
import { useUserStore } from "@/lib/userStore";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Download, ImagePlus, Upload } from "lucide-react";
import { Assessment } from "@/types/Assessment";
import { InputSubmission, Submission } from "@/types/Submission";
import { Question } from "@/types/Question";
import { getOneAssessment, submitAssessment } from "@/functions/Assessment";
import { getAssessmentQuestions } from "@/functions/Question";
import Image from "next/image";
import Link from "next/link";
import IKUploadImage from "@/components/imagekit/upload";
import ImageZoom from "@/components/image-zoom";
import { getAllSubmission } from "@/functions/Submission";

enum TimedAssessmentState {
  Instructions = 0,
  InProgress = 1,
  Completed = 2,
}

export default function AssessmentViewPage() {
  const { assessmentId } = useParams();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [assessment, setAssessment] = useState<Assessment>();
  const { user, loadUserFromCookie } = useUserStore();
  const [questions, setQuestions] = useState<Question["questions"]>();
  const [studentAnswers, setStudentAnswers] = useState<
    InputSubmission["answers"]
  >([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [timedAssessmentState, setTimedAssessmentState] =
    useState<TimedAssessmentState>(TimedAssessmentState.Instructions);
  const [shouldSubmit, setShouldSubmit] = useState(false);

  useEffect(() => {
    if (!user) loadUserFromCookie();
  }, [user, loadUserFromCookie]);

  useEffect(() => {
    setIsLoading(true);
    async function fetchData() {
      if (typeof assessmentId !== "string") return;
      try {
        await Promise.all([
          getOneAssessment(assessmentId).then((assessment) =>
            setAssessment(assessment),
          ),
          getAssessmentQuestions(assessmentId).then((questions) =>
            setQuestions(questions),
          ),
        ]);
      } catch (error) {
        toast.error((error as Error).message);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, [assessmentId]);

  const handleSubmit = async () => {
    setIsLoading(true);
    await submitAssessment(assessmentId as string, studentAnswers)
      .then((message) => {
        toast.success(message);
        router.push("/dashboard/assessments");
      })
      .catch((error) => {
        toast.error((error as Error).message);
        setIsLoading(false);
      });
  };

  return (
    <div className="space-y-6">
      <Card className="bg-white">
        <CardHeader>
          <CardTitle className="text-2xl">
            {assessment?.assessmentName}
          </CardTitle>
          <CardDescription>
            {assessment?.course.name} ({assessment?.course.code})
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <p>
              {assessment && (
                <>
                  <span className="font-semibold">Deadline:</span>{" "}
                  {new Date(assessment.submissionDeadline).toLocaleString()}
                </>
              )}
            </p>
          </div>
        </CardContent>
      </Card>
      {isLoading && (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
      )}
      <div className="space-y-6">
        {questions?.map((question, i) => (
          <Card key={i} className="bg-white">
            <CardHeader>
              <CardTitle className="text-lg">Question {i + 1}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {question.file && (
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
                <p>
                  {question.questionText.split("\n").map((line, idx) => (
                    <React.Fragment key={idx}>
                      {line}
                      <br />
                    </React.Fragment>
                  ))}
                </p>

                {question.questionType === "Objective" ? (
                  <RadioGroup
                    value={
                      studentAnswers.find((a) => a.questionId === question._id)
                        ?.answerText || ""
                    }
                    onValueChange={(answerText) =>
                      setStudentAnswers((studentAns) => {
                        const existingAnswer = studentAns.find(
                          (a) => a.questionId === question._id,
                        );
                        if (existingAnswer) {
                          return studentAns.map((a) => {
                            if (a.questionId === question._id) {
                              return { ...a, answerText };
                            }
                            return a;
                          });
                        } else {
                          return [
                            ...studentAns,
                            {
                              questionId: question._id,
                              answerText,
                            },
                          ];
                        }
                      })
                    }
                  >
                    {question.answers.map((option, j) => (
                      <div key={j} className="flex items-center space-x-2">
                        <RadioGroupItem
                          value={option}
                          id={`q${i}-option${j}`}
                        />
                        <Label htmlFor={`q${i}-option${j}`}>{option}</Label>
                      </div>
                    ))}
                  </RadioGroup>
                ) : (
                  <Textarea
                    className="min-h-[100px]"
                    value={
                      studentAnswers.find((a) => a.questionId === question._id)
                        ?.answerText || ""
                    }
                    onChange={(e) =>
                      setStudentAnswers((studentAns) => {
                        const existingAnswer = studentAns.find(
                          (a) => a.questionId === question._id,
                        );
                        if (existingAnswer) {
                          return studentAns.map((a) => {
                            if (a.questionId === question._id) {
                              return { ...a, answerText: e.target.value };
                            }
                            return a;
                          });
                        } else {
                          return [
                            ...studentAns,
                            {
                              questionId: question._id,
                              answerText: e.target.value,
                            },
                          ];
                        }
                      })
                    }
                  />
                )}

                <div className="border-2 border-dashed rounded-md p-6 flex flex-col items-center justify-center bg-muted/50">
                  {(() => {
                    const file = studentAnswers.find(
                      (a) => a.questionId === question._id,
                    )?.file;
                    if (file) {
                      return (
                        <div className="w-full">
                          {file?.fileType === "image" ? (
                            <ImageZoom imageUrl={file.url} alt="Question">
                              <Image
                                src={file.url}
                                alt={`Question ${i + 1}`}
                                width={150}
                                height={150}
                                className="object-cover hover:scale-105 transition-transform duration-200"
                              />
                            </ImageZoom>
                          ) : (
                            <div className="flex justify-center">
                              <Button className="mx-auto mb-2" asChild>
                                <Link href={file.url} target="_blank">
                                  Download File
                                </Link>
                              </Button>
                            </div>
                          )}
                          <Button
                            variant="outline"
                            size="sm"
                            className="w-full"
                            onClick={() =>
                              setStudentAnswers(
                                studentAnswers.map((studentAns) =>
                                  studentAns.questionId === question._id
                                    ? { ...studentAns, file: undefined }
                                    : studentAns,
                                ),
                              )
                            }
                          >
                            Remove File/Doc
                          </Button>
                        </div>
                      );
                    } else {
                      return (
                        <>
                          <Upload className="h-8 w-8 text-foreground mb-2" />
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
                              setFilePath={(file) =>
                                setStudentAnswers(
                                  studentAnswers.map((studentAns) =>
                                    studentAns.questionId === question._id
                                      ? { ...studentAns, file }
                                      : studentAns,
                                  ),
                                )
                              }
                            />
                          </Label>
                        </>
                      );
                    }
                  })()}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        <div className="flex justify-end">
          <Button type="submit" disabled={isLoading} onClick={handleSubmit}>
            {isLoading ? "Submitting..." : "Submit Assignment"}
          </Button>
        </div>
      </div>
    </div>
  );
}
