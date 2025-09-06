import { connect } from "@/lib/database";
import Course from "@/models/Course";
import Department from "@/models/Department";
import Lecturer from "@/models/Lecturer";
import Student from "@/models/Student";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    await connect();
    const departmentId = request.nextUrl.searchParams.get("departmentId");
    if (!departmentId) throw new Error("Missing required parameters");
    const department = await Department.findById(departmentId);
    if (!department) throw new Error("Cannot find department");

    const [countCourses, countStudents, countLecturers] = await Promise.all([
      Course.countDocuments({ departmentId }).exec(),
      Student.countDocuments({ department: departmentId }).exec(),
      Lecturer.countDocuments({ department: departmentId }).exec(),
    ]);

    return NextResponse.json({
      message: "Departments found",
      countCourses,
      countStudents,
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
