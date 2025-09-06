import { getUserIdFromCookie } from "@/functions/User";
import User from "@/models/User";
import Transaction from "@/models/Transaction";
import { NextRequest, NextResponse } from "next/server";
import { connect } from "@/lib/database";
import { sendMail } from "@/lib/sendMail";
import Student from "@/models/Student";
import Fee from "@/models/Fee";

export async function POST(request: NextRequest) {
  try {
    await connect();
    const { fees, transactionId } = await request.json();

    if (!fees || !Array.isArray(fees))
      throw new Error("Missing or invalid fees parameter");

    const currentUserId = getUserIdFromCookie(request);

    const foundFees = await Fee.find({ _id: { $in: fees } });
    if (foundFees.length !== fees.length)
      throw new Error("One or more fees not found");

    const user = await User.findById(currentUserId);
    if (!user) throw new Error("Cannot find user");

    const totalAmount = foundFees.reduce((sum, f) => sum + f.amount, 0);

    // Create transaction
    const transaction = await Transaction.create({
      transactionId,
      userId: user._id,
      amount: totalAmount,
      fees: foundFees.map((f) => f._id),
      status: "Pending",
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
    //   subject: `Payment Confirmed: ₦${fee.amount.toLocaleString()}`,
    //   intro_text: `Thank you for your payment of ₦${fee.amount.toLocaleString()} on ${paidAt}.`,
    //   body_text: `
    //   <p> Your transaction ID is ${transaction.transactionId}.</p>
    //   <p>You can download or print your official receipt here: <a href="${receiptUrl}">View Receipt</a></p>
    //   <p>In the meantime, if you have any questions or need assistance, just reach out to our support team at <a href="mailto:${process.env.NEXT_PUBLIC_SCHOOL_EMAIL}">${process.env.NEXT_PUBLIC_SCHOOL_EMAIL}</a>.</p>
    //   <p>We'd love to have you at ${process.env.NEXT_PUBLIC_SCHOOL_NAME}!</p>`,
    //   unsubscribe_url: "https://z1lms.com/unsubscribe",
    //   name: user.fullName,
    // });
    return NextResponse.json({
      message: "Payment Successful",
      transaction,
      amount: totalAmount,
    });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
