import { getUserIdFromCookie } from "@/functions/User";
import { connect } from "@/lib/database";
import Course from "@/models/Course";
import Department from "@/models/Department";
import Lecturer from "@/models/Lecturer";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    await connect();
    const currentUserId = getUserIdFromCookie(request);
    const lecturer = await Lecturer.findOne({ userId: currentUserId });
    if (!lecturer) throw new Error("Cannot find lecturer");

    const courses = await Course.find({ lecturer: lecturer._id });
    const departmentIds = courses.map((course) => course.departmentId);

    const departments = await Department.find({ _id: { $in: departmentIds } });
    return NextResponse.json({ message: "Departments found", departments });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
