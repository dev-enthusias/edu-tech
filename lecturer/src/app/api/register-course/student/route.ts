import { connect } from "@/lib/database";
import RegisterCourse from "@/models/RegisterCourse";
import Semester from "@/models/Semester";
import Session from "@/models/Session";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    await connect();
    const courseId = request.nextUrl.searchParams.get("courseId");
    if (!courseId) throw new Error("Missing required parameters");
    const semester = await Semester.findOne({ isActive: true });
    if (!semester) throw new Error("Semester not found");
    const session = await Session.findOne({ isActive: true });
    if (!session) throw new Error("Semester not found");
    const registered = await RegisterCourse.find({
      session: session._id,
      semester: semester._id,
      "coursesStats.courseId": courseId,
    }).populate({
      path: "student",
      populate: "userId",
    });
    return NextResponse.json({
      message: "Registered Student found",
      students: registered.map((regStudents) => regStudents.student),
    });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
