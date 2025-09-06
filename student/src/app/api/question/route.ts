import { connect } from "@/lib/database";
import Question from "@/models/Question";
import { NextRequest, NextResponse } from "next/server";

function shuffleArray(arr: string[]) {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export async function GET(request: NextRequest) {
  try {
    await connect();
    const assessmentId = request.nextUrl.searchParams.get("assessmentId");
    if (!assessmentId) throw new Error("Missing required parameters");
    const questionDoc = await Question.findOne({ assessmentId }).lean();
    if (!questionDoc)
      throw new Error("No questions found for this assessment.");

    const transformedQuestions = questionDoc.questions.map((q) => {
      if (q.questionType === "Objective") {
        const answers = shuffleArray([
          ...(q.wrongAnswers || []),
          q.correctAnswer,
        ]);
        const { correctAnswer, wrongAnswers, ...rest } = q;
        return {
          ...rest,
          answers,
        };
      }

      const { correctAnswer, wrongAnswers, ...rest } = q;
      return rest;
    });

    return NextResponse.json({
      message: "Questions found",
      questions: transformedQuestions,
    });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
