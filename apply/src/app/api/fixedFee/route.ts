import { connect } from "@/lib/database";
import FixedFee from "@/models/FixedFee";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    await connect();
    const fixedFee = await FixedFee.findOne()
      .populate("admissionFee")
      .populate("ssceFee")
      .populate("acceptanceFee")
      .populate("portalFee");
    if (!fixedFee) throw new Error("Cannot find fixed fees");
    return NextResponse.json({ message: "Fixed Fee found", fixedFee });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
