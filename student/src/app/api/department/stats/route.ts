import { getUserIdFromCookie } from "@/functions/User";
import { connect } from "@/lib/database";
import Course from "@/models/Course";
import Department from "@/models/Department";
import Lecturer from "@/models/Lecturer";
import Student from "@/models/Student";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    await connect();

    const currentUserId = getUserIdFromCookie(request);
    const student = await Student.findOne({ userId: currentUserId });
    if (!student) throw new Error("Cannot find student");
    const department = await Department.findById(student.department);
    if (!department) throw new Error("Cannot find department");
    const [countCourses, countLecturers] = await Promise.all([
      Course.countDocuments({ departmentId: student.department }).exec(),
      Lecturer.countDocuments({ department: student.department }).exec(),
    ]);

    return NextResponse.json({
      message: "Departments found",
      countCourses,
      countLecturers,
      department,
    });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
