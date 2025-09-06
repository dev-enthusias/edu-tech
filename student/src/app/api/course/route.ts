import { getUserIdFromCookie } from "@/functions/User";
import { connect } from "@/lib/database";
import Course from "@/models/Course";
import Student from "@/models/Student";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    await connect();

    const courseId = request.nextUrl.searchParams.get("courseId");
    if (courseId) {
      const course = await Course.findById(courseId)
        .populate({
          path: "lecturer",
          populate: "userId",
        })
        .populate("semesterId");
      return NextResponse.json({ message: "Course found", course });
    }

    const currentUserId = getUserIdFromCookie(request);
    const student = await Student.findOne({ userId: currentUserId });
    if (!student) throw new Error("Cannot find student");
    const courses = await Course.find({ departmentId: student.department })
      .populate({
        path: "lecturer",
        populate: "userId",
      })
      .populate("semesterId");
    return NextResponse.json({ message: "Courses found", courses });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
