import { getUserIdFromCookie } from "@/functions/User";
import { connect } from "@/lib/database";
import GradeScheme from "@/models/GradeScheme";
import Semester from "@/models/Semester";
import Student from "@/models/Student";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    await connect();
    const currentUserId = getUserIdFromCookie(request);
    const student = await Student.findOne({ userId: currentUserId });
    if (!student) throw new Error("Cannot find student");
    const semester = await Semester.findOne({ isActive: true });
    if (!semester) throw new Error("No active semester");

    const gradeScheme = await GradeScheme.findOne({
      level: student.level,
      department: student.department,
      semester: semester._id,
    });
    if (!gradeScheme) throw new Error("Cannot find grading scheme");
    return NextResponse.json({
      message: "Register Courses found",
      gradeScheme,
    });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
