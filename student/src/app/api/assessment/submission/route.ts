import { getUserIdFromCookie } from "@/functions/User";
import { connect } from "@/lib/database";
import Student from "@/models/Student";
import Submission from "@/models/Submission";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    await connect();
    const currentUserId = getUserIdFromCookie(request);
    const student = await Student.findOne({ userId: currentUserId });
    if (!student) throw new Error("Cannot find student");
    const submissions = await Submission.find({ studentId: student._id })
      .populate("assessmentId")
      .populate("studentId");
    return NextResponse.json({ message: "Submissions found", submissions });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
