import { connect } from "@/lib/database";
import Lecturer from "@/models/Lecturer";
import { InputLecturer } from "@/types/Lecturer";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    await connect();
    const inputLecturer = (await request.json()) as InputLecturer;
    if (!inputLecturer) throw new Error("Missing required parameters");
    const existingLecturer = await Lecturer.findOne({
      userId: inputLecturer.userId,
    });
    if (existingLecturer) {
      existingLecturer.department = inputLecturer.department;
      await existingLecturer.save();
      return NextResponse.json(
        { message: "Lecturer updated" },
        { status: 201 },
      );
    } else {
      const lecturer = await Lecturer.create(inputLecturer);
      if (!lecturer) throw new Error("Cannot add new lecturer");
      return NextResponse.json(
        { message: "New lecturer added" },
        { status: 201 },
      );
    }
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}

export async function GET() {
  try {
    await connect();
    const lecturers = await Lecturer.find();
    return NextResponse.json({ message: "Lecturers found", lecturers });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
