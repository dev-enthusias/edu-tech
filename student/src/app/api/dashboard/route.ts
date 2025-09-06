import { getUserIdFromCookie } from "@/functions/User";
import { connect } from "@/lib/database";
import Course from "@/models/Course";
import Student from "@/models/Student";
import Assessment from "@/models/Assessment";
import Semester from "@/models/Semester";
import RegisterCourse from "@/models/RegisterCourse";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    await connect();
    const userId = getUserIdFromCookie(request);
    if (!userId) throw new Error("User not authenticated");

    const student = await Student.findOne({ userId });
    if (!student) throw new Error("Student not found");

    const activeSemester = await Semester.findOne({ isActive: true });
    if (!activeSemester) throw new Error("No active semester");

    const registeredCourses = await RegisterCourse.find({
      student: student._id,
      semester: activeSemester._id,
    });

    const courseIds = registeredCourses.map(
      (course) => (course.coursesStats as any).courseId,
    );

    const assessments = await Assessment.find({
      course: { $in: courseIds },
      submissionDeadline: { $gte: new Date() },
    });

    return NextResponse.json({
      message: "Dashboard data found",
      data: {
        totalCourses: registeredCourses.length,
        ongoingAssignments: assessments.length,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
