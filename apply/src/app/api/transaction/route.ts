import { getUserIdFromCookie } from "@/functions/User";
import User from "@/models/User";
import Transaction from "@/models/Transaction";
import { NextRequest, NextResponse } from "next/server";
import { connect } from "@/lib/database";
import Charge from "@/models/Charge";
import { Fee } from "@/types/Fee";
import { sendMail } from "@/lib/sendMail";
import Department from "@/models/Department";

export async function POST(request: NextRequest) {
  try {
    await connect();
    const { fees } = await request.json();
    const amount = fees.reduce(
      (total: number, fee: Fee) => total + fee.amount,
      0,
    );
    if (!amount) throw new Error("Missing required parameter");
    const currentUserId = getUserIdFromCookie(request);
    const user = await User.findById(currentUserId);
    if (!user) throw new Error("Cannot find user");
    const transaction = await Transaction.create({
      userId: user._id,
      amount,
      fees,
      status: "Success",
    });
    if (!transaction) throw new Error("Cannot start new transaction");
    const paidAt = new Date().toLocaleString("en-NG", {
      dateStyle: "long",
      timeStyle: "short",
    });
    const receiptUrl = `${process.env.NEXT_PUBLIC_BASE_URL}/me/payments/verify/${transaction.transactionId}`;
    // await sendMail({
    //   to: user.email,
    //   logo: process.env.NEXT_PUBLIC_SCHOOL_LOGO!,
    //   subject: `Payment Confirmed: ₦${amount.toLocaleString()}`,
    //   intro_text: `Thank you for your payment of ₦${amount.toLocaleString()} on ${paidAt}.`,
    //   body_text: `
    //   <p> Your transaction ID is ${transaction.transactionId}.</p>
    //   <p>You can download or print your official receipt here: <a href="${receiptUrl}">View Receipt</a></p>
    //   <p>In the meantime, if you have any questions or need assistance, just reach out to our support team at <a href="mailto:${process.env.NEXT_PUBLIC_SCHOOL_EMAIL}">${process.env.NEXT_PUBLIC_SCHOOL_EMAIL}</a>.</p>
    //   <p>We'd love to have you at ${process.env.NEXT_PUBLIC_SCHOOL_NAME}!</p>`,
    //   unsubscribe_url: "https://z1lms.com/unsubscribe",
    //   name: user.fullName,
    // });
    return NextResponse.json({
      message: "Payment Confirmed",
      transactionId: transaction.transactionId,
      amount,
    });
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
    const currentUserId = getUserIdFromCookie(request);
    const transactionId = request.nextUrl.searchParams.get("transactionId");
    if (transactionId) {
      const transaction = await Transaction.findOne({
        transactionId,
        userId: currentUserId,
      })
        .populate("userId")
        .populate("charge")
        .populate("fees");
      if (!transaction) throw new Error("Cannot find transaction");
      return NextResponse.json(
        { message: "Transaction found", transaction },
        { status: 200 },
      );
    }
    const transactions = await Transaction.find({
      userId: currentUserId,
    })
      .populate("userId")
      .populate("charge")
      .populate("fees");

    return NextResponse.json(
      { message: "Applications found", transactions },
      { status: 200 },
    );
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
