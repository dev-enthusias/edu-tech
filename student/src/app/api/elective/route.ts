import { getUserIdFromCookie } from "@/functions/User";
import { connect } from "@/lib/database";
import Elective from "@/models/Elective";
import Semester from "@/models/Semester";
import Student from "@/models/Student";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    await connect();
    const currentUserId = getUserIdFromCookie(request);
    const student = await Student.findOne({ userId: currentUserId });
    if (!student) throw new Error("Cannot find Error");
    const semester = await Semester.findOne({ isActive: true });
    if (!semester) throw new Error("Cannot find active semester");
    const electives = await Elective.find({
      level: student.level,
      semester: semester._id,
      department: student.department,
    })
      .populate({
        path: "course",
        populate: [
          {
            path: "lecturer",
            populate: {
              path: "userId",
            },
          },
          {
            path: "departmentId",
          },
        ],
      })
      .populate("department")
      .populate("semester");
    return NextResponse.json({ message: "Electives found", electives });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
