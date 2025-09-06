import { connect } from "@/lib/database";
import Semester from "@/models/Semester";
import Session from "@/models/Session";
import StudentResult from "@/models/StudentResult";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    await connect();
    const { courseId, studentId, assessmentType, assessmentName, score } =
      await req.json();
    const session = await Session.findOne({ isActive: true });
    if (!session) throw new Error("Cannot find active session");
    const semester = await Semester.findOne({ isActive: true });
    if (!semester) throw new Error("Cannot find active semester");
    const result = await StudentResult.findOneAndUpdate(
      { course: courseId, student: studentId, session, semester },
      {
        $push: {
          blankAssessments: {
            assessmentType,
            name: assessmentName,
            score,
          },
        },
      },
      { upsert: true, new: true },
    );

    return NextResponse.json({
      message: "Blank assessment added successfully",
      result,
    });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message },
      { status: 500 },
    );
  }
}
