import { connect } from "@/lib/database";
import Course from "@/models/Course";
import GradeScheme from "@/models/GradeScheme";
import Semester from "@/models/Semester";
import Session from "@/models/Session";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    await connect();

    const activeSemester = await Semester.findOne({ isActive: true });
    if (!activeSemester) throw new Error("No active semester");

    const courseId = request.nextUrl.searchParams.get("courseId");
    const course = await Course.findById(courseId);
    if (course) {
      const gradeScheme = await GradeScheme.findOne({
        level: course.level,
        department: course.departmentId,
        semester: course.semesterId,
      });
      if (!gradeScheme) throw new Error("Cannot find grade scheme");
      return NextResponse.json({ message: "Grade Scheme found", gradeScheme });
    }

    const assessmentId = request.nextUrl.searchParams.get("assessmentId");
    const assessmentTypeId =
      request.nextUrl.searchParams.get("assessmentTypeId");
    if (assessmentId && assessmentTypeId) {
      // const assessment;
    }

    const gradeSchemes = await GradeScheme.find({
      department: course.departmentId,
      semester: course.semesterId,
    });
    return NextResponse.json({ message: "Grade Scheme found", gradeSchemes });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
