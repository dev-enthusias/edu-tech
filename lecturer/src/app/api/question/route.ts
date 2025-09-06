import { connect } from "@/lib/database";
import Question from "@/models/Question";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    await connect();

    const assessmentId = request.nextUrl.searchParams.get("assessmentId");
    if (!assessmentId) throw new Error("Missing required parameters");

    const question = await Question.findOne({ assessmentId });
    return NextResponse.json({ message: "Questions found", question });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
