import { getUserIdFromCookie } from "@/functions/User";
import { connect } from "@/lib/database";
import Student from "@/models/Student";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    await connect();
    const currentUserId = getUserIdFromCookie(request);
    const student = await Student.findOne({ userId: currentUserId });
    if (!student) throw new Error("Cannot find student");
    const students = await Student.find({
      department: student.department,
    })
      .populate({ path: "userId", select: "fullName photo" })
      .select("-cgpa");
    return NextResponse.json({ message: "Students found", students });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
