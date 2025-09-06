import { connect } from "@/lib/database";
import Course from "@/models/Course";
import GradeScheme from "@/models/GradeScheme";
import Semester from "@/models/Semester";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    await connect();

    const activeSemester = await Semester.findOne({ isActive: true });
    if (!activeSemester) throw new Error("No active semester");

    const gradeSchemes = await GradeScheme.find({
      semester: activeSemester,
    });
    return NextResponse.json({ message: "Grade Scheme found", gradeSchemes });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
