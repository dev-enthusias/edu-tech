import { connect } from "@/lib/database";
import Charge from "@/models/Charge";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  try {
    await connect();
    const charges = await Charge.find()
      .populate("session")
      .populate("period")
      .populate("department");
    return NextResponse.json({ message: "Charges found", charges });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
