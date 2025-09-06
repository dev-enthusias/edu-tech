import { getUserIdFromCookie } from "@/functions/User";
import { connect } from "@/lib/database";
import Course from "@/models/Course";
import Lecturer from "@/models/Lecturer";
import Semester from "@/models/Semester";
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

    const departmentId = request.nextUrl.searchParams.get("departmentId");
    if (departmentId) {
      const courses = await Course.find({ departmentId })
        .populate({
          path: "lecturer",
          populate: "userId",
        })
        .populate("semesterId");
      return NextResponse.json({ message: "Courses found", courses });
    }

    const me = request.nextUrl.searchParams.get("me");
    if (me && me === "true") {
      const currentUserId = getUserIdFromCookie(request);
      const lecturer = await Lecturer.findOne({ userId: currentUserId });
      if (!lecturer) throw new Error("Cannot find lecturer");

      const activeSemester = await Semester.findOne({ isActive: true });
      if (!activeSemester) throw new Error("No active semester");

      const courses = await Course.find({
        lecturer: lecturer._id,
        semesterId: activeSemester._id,
      })
        .populate({
          path: "lecturer",
          populate: "userId",
        })
        .populate("semesterId");
      return NextResponse.json({ message: "Courses found", courses });
    }

    const courses = await Course.find()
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
