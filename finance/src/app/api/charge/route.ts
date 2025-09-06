import { connect } from "@/lib/database";
import Charge from "@/models/Charge";
import { InputCharge } from "@/types/Charge";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    await connect();
    const { label, fees, period, session, department } =
      (await request.json()) as InputCharge;
    if (!label || !period || !session || !Array.isArray(fees))
      throw new Error("Missing required parameters");
    const charge = await Charge.create({
      label,
      period,
      session,
      fees,
      department: department?.trim() ? department : undefined,
    });
    if (!charge) throw new Error("Cannot set new charge");
    return NextResponse.json({ message: "New charge added" }, { status: 201 });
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
    const charges = await Charge.find()
      .populate("session")
      .populate("period")
      .populate("department");
    return NextResponse.json({ message: "Applications found", charges });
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
    const { chargeId, label, fees, period, session, department } =
      (await request.json()) as InputCharge & { chargeId: string };
    if (!chargeId || !label || !period || !session || !Array.isArray(fees))
      throw new Error("Missing required parameters");
    const charge = await Charge.findByIdAndUpdate(
      chargeId,
      {
        label,
        period,
        session,
        fees,
        department: department?.trim() ? department : undefined,
      },
      { new: true },
    );
    if (!charge) throw new Error("Cannot edit charge");
    return NextResponse.json({ message: "Charge edited" });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
