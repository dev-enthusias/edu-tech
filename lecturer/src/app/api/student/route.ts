import { connect } from "@/lib/database";
import Student from "@/models/Student";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    await connect();
    const departmentId = request.nextUrl.searchParams.get("departmentId");
    if (departmentId) {
      const students = await Student.find({
        department: departmentId,
      }).populate("userId");
      return NextResponse.json({ message: "Students found", students });
    }
    const students = await Student.find().populate("userId");
    return NextResponse.json({ message: "Students found", students });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
