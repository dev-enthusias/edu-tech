import { connect } from "@/lib/database";
import Installment from "@/models/Installment";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  try {
    await connect();
    const installments = await Installment.find()
      .populate("mainFee")
      .populate("installments");
    return NextResponse.json({ message: "Installments found", installments });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
