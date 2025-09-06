import { getUserIdFromCookie } from "@/functions/User";
import { connect } from "@/lib/database";
import Course from "@/models/Course";
import Semester from "@/models/Semester";
import Session from "@/models/Session";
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
    const courses = await Course.find({
      departmentId: student.department,
      semesterId: semester._id,
    });
    return NextResponse.json({
      message: "Register Courses found",
      courses,
    });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
