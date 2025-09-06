import { connect } from "@/lib/database";
import Fee from "@/models/Fee";
import { InputFee } from "@/types/Fee";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    await connect();
    const {
      label,
      amount,
      department,
      session,
      fixedFee,
      installment,
      installmentable,
    } = await request.json();
    if (
      !label ||
      !amount ||
      !session ||
      typeof fixedFee !== "boolean" ||
      typeof installment !== "boolean" ||
      typeof installmentable !== "boolean"
    )
      throw new Error("Missing required parameters");
    const fee = await Fee.create({
      label,
      amount,
      session,
      fixedFee,
      installment,
      installmentable,
      department: department?.trim() ? department : undefined,
    });
    if (!fee) throw new Error("Cannot add new fee");
    return NextResponse.json({ message: "New fee added" }, { status: 201 });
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

export async function PATCH(request: NextRequest) {
  try {
    await connect();
    const {
      feeId,
      label,
      amount,
      department,
      session,
      fixedFee,
      installment,
      installmentable,
    } = await request.json();
    if (
      !feeId ||
      !label ||
      !amount ||
      !session ||
      typeof fixedFee !== "boolean" ||
      typeof installment !== "boolean" ||
      typeof installmentable !== "boolean"
    )
      throw new Error("Missing required parameters");
    console.log("department", department);
    const updateData: any = {
      label,
      amount,
      session,
      fixedFee,
      installment,
      installmentable,
    };

    if (department?.trim().length !== 0) {
      updateData.department = department;
    } else {
      updateData.$unset = { department: "" };
    }

    const fee = await Fee.findByIdAndUpdate(feeId, updateData, { new: true });
    if (!fee) throw new Error("Cannot edit fee");
    return NextResponse.json({ message: "Fee edited" });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
