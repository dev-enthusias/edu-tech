import { getUserIdFromCookie } from "@/functions/User";
import { connect } from "@/lib/database";
import Course from "@/models/Course";
import Lecturer from "@/models/Lecturer";
import Student from "@/models/Student";
import Assessment from "@/models/Assessment";
import Semester from "@/models/Semester";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    await connect();
    const userId = getUserIdFromCookie(request);
    if (!userId) throw new Error("User not authenticated");

    const lecturer = await Lecturer.findOne({ userId });
    if (!lecturer) throw new Error("Lecturer not found");

    const activeSemester = await Semester.findOne({ isActive: true });
    if (!activeSemester) throw new Error("No active semester");

    const courses = await Course.find({
      lecturer: lecturer._id,
      semesterId: activeSemester._id,
    });

    const courseIds = courses.map((course) => course._id);

    const students = await Student.find({
      department: { $in: courses.map((course) => course.departmentId) },
      level: { $in: courses.map((course) => course.level) },
    });

    const assessments = await Assessment.find({
      course: { $in: courseIds },
      submissionDeadline: { $gte: new Date() },
    });

    return NextResponse.json({
      message: "Dashboard data found",
      data: {
        totalCourses: courses.length,
        totalStudents: students.length,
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
