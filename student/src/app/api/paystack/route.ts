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

    const { amount, reference, subaccount, transaction_charge } =
      await request.json();
    if (
      !amount ||
      !reference ||
      !subaccount ||
      transaction_charge === undefined
    )
      throw new Error("Missing required parameters");

    const user = await User.findById(currentUserId);
    if (!user) throw new Error("Cannot find User");

    const amountToReceive = Number(amount); // original amount set from finance
    const grossedUpAmount = amountToReceive / (1 - 0.015); // add 1.5% paystack fee
    const paystackAmount = Math.ceil(grossedUpAmount * 100); // converting to kobo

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
          subaccount,
          transaction_charge,
          bearer: "subaccount",
          callback_url: `${process.env.NEXT_PUBLIC_BASE_URL}/dashboard/payments/${reference}/${amount}`,
        }),
      }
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
      { status: 400 }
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
      }
    );
    const paystackData = await paystackResponse.json();

    if (
      !paystackResponse.ok ||
      !paystackData.status ||
      paystackData.data.status !== "success" ||
      paystackData.data.reference !== reference
    )
      throw new Error("Something went wrong with the transaction");

    const transaction = await Transaction.findOneAndUpdate(
      { transactionId: reference },
      { status: "Success" },
      { new: true }
    );
    if (!transaction) throw new Error("Cannot verify transaction");

    const paidAt = new Date().toLocaleString("en-NG", {
      dateStyle: "long",
      timeStyle: "short",
    });
    const receiptUrl = `${process.env.NEXT_PUBLIC_BASE_URL}/me/payments/verify/${reference}`;
    await sendMail({
      to: user.email,
      logo: process.env.NEXT_PUBLIC_SCHOOL_LOGO!,
      subject: `Payment Confirmed: ₦${Number(amount / 100).toLocaleString()}`,
      intro_text: `Hi ${user.fullName},`,
      body_text: `
      <p>We are pleased to confirm receipt of your payment of <b>₦${Number(
        amount / 100
      ).toLocaleString()}</b> made on <b>${paidAt}</b>.</p>
      <p><b>Transaction ID:</b> ${reference}.</p>
      <p>You may view, download, or print your official receipt here: <a href="${receiptUrl}">View Receipt</a></p>
      <p>If you have any questions or require further assistance, kindly reach the Bursary at <b><a href="mailto:${
        process.env.NEXT_PUBLIC_BURSARY_EMAIL
      }">${process.env.NEXT_PUBLIC_BURSARY_EMAIL}</a></b>.</p>
      <p>Thank you once again for your payment. We look forward to welcoming you to the <b>${
        process.env.NEXT_PUBLIC_SCHOOL_NAME
      }</b>.</p>
      <p>Warm regards,<br>
      ${process.env.NEXT_PUBLIC_SCHOOL_NAME}</p>`,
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
      { status: 400 }
    );
  }
}
