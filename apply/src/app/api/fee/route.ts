import { connect } from "@/lib/database";
import Fee from "@/models/Fee";
import FixedFee from "@/models/FixedFee";
import Session from "@/models/Session";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    await connect();
    const session = await Session.findOne({ isActive: true });
    if (!session) throw new Error("No active academic session");
    const landingPage = request.nextUrl.searchParams.get("landingPage");
    if (landingPage && landingPage === "true") {
      const fees = await Fee.find({
        department: { $exists: true },
        // installmentable: true,
        installment: false,
        fixedFee: false,
        session: session._id,
      }).populate("department");
      return NextResponse.json({ message: "Fee found", fees });
    }
    const acceptance = request.nextUrl.searchParams.get("acceptance");
    if (acceptance && acceptance === "true") {
      const fee = await Fee.findOne({
        label: "Admission Acceptance Fee",
      }).populate("department");
      return NextResponse.json({ message: "Fee found", fee });
    }
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
