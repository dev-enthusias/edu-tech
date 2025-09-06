import { connect } from "@/lib/database";
import Fee from "@/models/Fee";
import { getUserIdFromCookie } from "@/functions/User";
import Student from "@/models/Student";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    await connect();
    const currentUserId = getUserIdFromCookie(request);
    const student = await Student.findOne({ userId: currentUserId });
    if (!student) throw new Error("Cannot find account");

    const installment = request.nextUrl.searchParams.get("installment");
    const installmentable = request.nextUrl.searchParams.get("installmentable");
    const fixedFee = request.nextUrl.searchParams.get("fixedFee");
    if (installment && installment === "true") {
      const fees = await Fee.find({ installment: true })
        .populate("department")
        .populate("session");
      return NextResponse.json({ message: "Fees found", fees });
    }
    if (installmentable && installmentable === "true") {
      const fees = await Fee.find({ installmentable: true })
        .populate("department")
        .populate("session");
      return NextResponse.json({ message: "Fees found", fees });
    }
    if (fixedFee && fixedFee === "true") {
      const fees = await Fee.find({ fixedFee: true })
        .populate("department")
        .populate("session");
      return NextResponse.json({ message: "Fees found", fees });
    }
    const fees = await Fee.find().populate("department").populate("session");
    return NextResponse.json({ message: "Fees found", fees });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
