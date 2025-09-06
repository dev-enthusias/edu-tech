import { getUserIdFromCookie } from "@/functions/User";
import { connect } from "@/lib/database";
import Department from "@/models/Department";
import Student from "@/models/Student";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    await connect();
    const currentUserId = getUserIdFromCookie(request);
    const student = await Student.findOne({ userId: currentUserId });
    if (!student) throw new Error("Cannot find student");
    const department = await Department.findById(student.department).populate(
      "facultyId",
    );
    return NextResponse.json({ message: "Department found", department });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
