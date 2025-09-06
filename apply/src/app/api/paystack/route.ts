import { getUserIdFromCookie } from "@/functions/User";
import { connect } from "@/lib/database";
import { sendMail } from "@/lib/sendMail";
import Transaction from "@/models/Transaction";
import User from "@/models/User";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    await connect();

    const currentUserId = getUserIdFromCookie(request);

    const { amount, reference, applicationId } = await request.json();
    if (!amount || !reference) throw new Error("Missing required parameters");

    const user = await User.findById(currentUserId);
    if (!user) throw new Error("Cannot find User");

    const amountToReceive = Number(amount); // original amount set from finance
    const grossedUpAmount = amountToReceive / (1 - 0.015); // add 1.5% paystack fee
    const paystackAmount = Math.round(grossedUpAmount * 100); // converting to kobo

    const paystackResponse = await fetch(
      `https://api.paystack.co/transaction/initialize`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.PAYSTACK_PRIVATE_KEY}`,
        },
        body: JSON.stringify({
          email: user.email,
          reference,
          amount: paystackAmount,
          callback_url: applicationId
            ? `${process.env.NEXT_PUBLIC_BASE_URL}/me/payments/${reference}/${amount}/${applicationId}`
            : `${process.env.NEXT_PUBLIC_BASE_URL}/me/payments/${reference}/${amount}`,
        }),
      },
    );
    const paystackData = await paystackResponse.json();
    if (!paystackResponse.ok) throw new Error("Cannot initiate paystack");

    return NextResponse.json({
      message: "Transaction Initiated",
      paystackData,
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
    const user = await User.findById(currentUserId);
    if (!user) throw new Error("Cannot find User");
    const reference = request.nextUrl.searchParams.get("reference");
    const amount = Number(request.nextUrl.searchParams.get("amount")) * 100;
    if (!amount || !reference) throw new Error("Missing required parameters");

    const paystackResponse = await fetch(
      `https://api.paystack.co/transaction/verify/${reference}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.PAYSTACK_PRIVATE_KEY}`,
        },
      },
    );
    const paystackData = await paystackResponse.json();
    if (
      !paystackResponse.ok ||
      !paystackData.status ||
      paystackData.data.status !== "success" ||
      paystackData.data.reference !== reference
    )
      throw new Error("Encountered an error verifying transaction");

    const transaction = await Transaction.findOneAndUpdate(
      { transactionId: reference },
      { status: "Success" },
      { new: true },
    );
    if (!transaction) throw new Error("Cannot verify transaction");

    const paidAt = new Date().toLocaleString("en-NG", {
      dateStyle: "long",
      timeStyle: "short",
    });
    const amt = amount / 100;
    const receiptUrl = `${process.env.NEXT_PUBLIC_BASE_URL}/me/payments/verify/${reference}`;
    await sendMail({
      to: user.email,
      logo: process.env.NEXT_PUBLIC_SCHOOL_LOGO!,
      subject: `Payment Confirmed: ₦${Number(amt).toLocaleString()}`,
      intro_text: `Thank you for your payment of ₦${Number(amt).toLocaleString()} on ${paidAt}.`,
      body_text: `
      <p> Your transaction ID is ${reference}.</p>
      <p>You can download or print your official receipt here: <a href="${receiptUrl}">View Receipt</a></p>
      <p>In the meantime, if you have any questions or need assistance, just reach out to our support team at <a href="mailto:${process.env.NEXT_PUBLIC_SCHOOL_EMAIL}">${process.env.NEXT_PUBLIC_SCHOOL_EMAIL}</a>.</p>
      <p>We'd love to have you at ${process.env.NEXT_PUBLIC_SCHOOL_NAME}!</p>`,
      unsubscribe_url: "https://z1lms.com/unsubscribe",
      name: user.fullName,
    });
    return NextResponse.json({
      message: "Verification successful",
      paystackData,
    });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
