import { connect } from "@/lib/database";
import Department from "@/models/Department";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  try {
    await connect();
    const departments = await Department.find();
    return NextResponse.json({ message: "Departments found", departments });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
