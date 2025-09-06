import { connect } from "@/lib/database";
import Installment from "@/models/Installment";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    await connect();
    const { mainFee, installments } = await request.json();
    if (!mainFee || !Array.isArray(installments))
      throw new Error("Missing required parameters");
    const installment = await Installment.create({ mainFee, installments });
    if (!installment) throw new Error("Cannot set installments");
    return NextResponse.json(
      { message: "Installment payment added" },
      { status: 201 },
    );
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

export async function PATCH(request: NextRequest) {
  try {
    await connect();
    const { installmentId, mainFee, installments } = await request.json();
    if (!installmentId || !Array.isArray(installments))
      throw new Error("Missing required parameters");
    const installment = await Installment.findByIdAndUpdate(
      installmentId,
      { mainFee, installments },
      { new: true },
    );
    if (!installments) throw new Error("Cannot edit Installment");
    return NextResponse.json({ message: "Installment payment edited" });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
