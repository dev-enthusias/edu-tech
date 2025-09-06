import { getUserIdFromCookie } from "@/functions/User";
import { connect } from "@/lib/database";
import { sendMail } from "@/lib/sendMail";
import Transaction from "@/models/Transaction";
import User from "@/models/User";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    await connect();
    const currentUserId = getUserIdFromCookie(request);
    const user = await User.findById(currentUserId);
    if (!user) throw new Error("Cannot find User");
    const reference = request.nextUrl.searchParams.get("reference");
    const amount = Number(request.nextUrl.searchParams.get("amount")) * 100;
    if (!amount || !reference) throw new Error("Missing required parameters");

    const transaction = await Transaction.findOneAndUpdate(
      { transactionId: reference, amount: amount / 100 },
      { status: "Success" },
      { new: true },
    );
    if (!transaction) throw new Error("Transaction not found");

    const paidAt = new Date().toLocaleString("en-NG", {
      dateStyle: "long",
      timeStyle: "short",
    });
    const receiptUrl = `${process.env.NEXT_PUBLIC_BASE_URL}/dashboard/payments/verify/${reference}`;
    await sendMail({
      to: user.email,
      logo: process.env.NEXT_PUBLIC_SCHOOL_LOGO!,
      subject: `Payment Confirmed: ₦${Number(amount / 100).toLocaleString()}`,
      intro_text: `Thank you for your payment of ₦${Number(amount / 100).toLocaleString()} on ${paidAt}.`,
      body_text: `
      <p> Your transaction ID is ${reference}.</p>
      <p>You can download or print your official receipt here: <a href="${receiptUrl}">View Receipt</a></p>
      <p>In the meantime, if you have any questions or need assistance, just reach out to our support team at <a href="mailto:${process.env.NEXT_PUBLIC_SCHOOL_EMAIL}">${process.env.NEXT_PUBLIC_SCHOOL_EMAIL}</a>.</p>
      <p>We'd love to have you at ${process.env.NEXT_PUBLIC_SCHOOL_NAME}!</p>`,
      unsubscribe_url: "https://z1lms.com/unsubscribe",
      name: user.fullName,
    });
    return NextResponse.json(
      {
        message: "Transaction Successful",
        paystackData: {
          data: {
            id: transaction._id.toString(),
            amount: transaction.amount,
            status: "success",
            reference: transaction.transactionId,
          },
        },
      },
      { status: 201 },
    );
  } catch (error) {
    return NextResponse.json(
      {
        message: (error as Error).message,
        error,
      },
      { status: 400 },
    );
  }
}
