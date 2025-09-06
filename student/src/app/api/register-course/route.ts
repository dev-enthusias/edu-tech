import { getUserIdFromCookie } from "@/functions/User";
import { connect } from "@/lib/database";
import RegisterCourse from "@/models/RegisterCourse";
import Semester from "@/models/Semester";
import Session from "@/models/Session";
import Student from "@/models/Student";
import { InputRegisterCourse } from "@/types/RegisterCourse";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    await connect();
    const { totalCourseUnits, coursesStats } =
      (await request.json()) as InputRegisterCourse;
    if (!totalCourseUnits || !coursesStats)
      throw new Error("Missing required parameters");
    const currentUserId = getUserIdFromCookie(request);
    const student = await Student.findOne({ userId: currentUserId });
    if (!student) throw new Error("Cannot find student");

    // Step 1: Find failed course IDs from previous results (grade <= 30)
    // const failedCoursesResult = await RegisterCourse.aggregate([
    //   { $match: { "coursesStats.grade": { $lte: 30 } } },
    //   { $unwind: "$coursesStats" },
    //   { $match: { "coursesStats.grade": { $lte: 30 } } },
    //   {
    //     $group: {
    //       _id: null,
    //       failedCourseIds: { $addToSet: "$coursesStats.courseId" },
    //     },
    //   },
    // ]);

    // const failedCourseIds =
    //   failedCoursesResult.length > 0
    //     ? failedCoursesResult[0].failedCourseIds
    //     : [];
    // Now 'failedCourseIds' is an array of course IDs (strings)

    const semester = await Semester.findOne({ isActive: true });
    if (!semester) throw new Error("No active semester");
    const session = await Session.findOne({ isActive: true });
    if (!session) throw new Error("No active session");
    const registerCourse = await RegisterCourse.create({
      semester: semester._id,
      session: session._id,
      student: student._id,
      totalCourseUnits,
      coursesStats,
    });
    if (!registerCourse) throw new Error("Cannot register course");
    return NextResponse.json(
      { message: "Courses Registered" },
      { status: 201 },
    );
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    await connect();
    const currentUserId = getUserIdFromCookie(request);
    const student = await Student.findOne({ userId: currentUserId });
    if (!student) throw new Error("Cannot find student");
    const registerCourses = await RegisterCourse.find({
      student: student._id,
    })
      .populate("semester")
      .populate("session")
      .populate("student")
      .populate({
        path: "coursesStats.courseId",
        populate: [
          {
            path: "lecturer",
            populate: "userId",
          },
          "semesterId",
        ],
      });
    return NextResponse.json({
      message: "Register Courses found",
      registerCourses,
    });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
