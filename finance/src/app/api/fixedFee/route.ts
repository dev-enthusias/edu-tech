import { connect } from "@/lib/database";
import FixedFee from "@/models/FixedFee";
import { InputFixedFee } from "@/types/FixedFee";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    await connect();
    const { admissionFee, acceptanceFee, portalFee, ssceFee } =
      await request.json();
    if (!admissionFee || !acceptanceFee || !portalFee || !ssceFee)
      throw new Error("Missing required parameters");
    const fixedFee = await FixedFee.findOneAndUpdate(
      {},
      {
        admissionFee,
        acceptanceFee,
        portalFee,
        ssceFee,
      },
      { new: true, upsert: true },
    );
    if (!fixedFee) throw new Error("Cannot set Fixed Fee");
    return NextResponse.json({ message: "Fixed Fee Set" }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}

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
