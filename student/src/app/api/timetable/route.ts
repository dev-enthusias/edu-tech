import { getUserIdFromCookie } from "@/functions/User";
import { connect } from "@/lib/database";
import Semester from "@/models/Semester";
import Student from "@/models/Student";
import Timetable from "@/models/Timetable";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    await connect();
    const currentUserId = getUserIdFromCookie(request);
    const student = await Student.findOne({ userId: currentUserId });
    if (!student) throw new Error("cannot find student");
    const semester = await Semester.findOne({ isActive: true });
    if (!semester) throw new Error("Cannot find active semester");
    const timetable = await Timetable.findOne({
      department: { $in: [student.department] },
      semester: semester._id,
      level: student.level,
    }).populate({
      path: "entries.course",
      populate: {
        path: "lecturer",
        populate: "userId",
      },
    });
    if (!timetable) throw new Error("Cannot find timetable");
    return NextResponse.json({
      message: "Timetable found",
      timetable,
    });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
