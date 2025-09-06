import { connect } from "@/lib/database";
import Charge from "@/models/Charge";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  try {
    await connect();
    const charge = await Charge.findOne({ label: "Registeration Fees" })
      .populate("fees")
      .populate("session")
      .populate("period");
    return NextResponse.json({ message: "Charge found", charge });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
