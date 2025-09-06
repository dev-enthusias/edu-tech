import { connect } from "@/lib/database";
import { NextResponse } from "next/server";
import Period from "@/models/Semester";

export async function GET() {
  try {
    await connect();
    const periods = await Period.find();
    return NextResponse.json({ message: "Periods found", periods });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
