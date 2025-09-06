import { getUserIdFromCookie } from "@/functions/User";
import User from "@/models/User";
import Transaction from "@/models/Transaction";
import { NextRequest, NextResponse } from "next/server";
import { connect } from "@/lib/database";
import Charge from "@/models/Charge";
import { Fee } from "@/types/Fee";
import { sendMail } from "@/lib/sendMail";
import Student from "@/models/Student";

export async function POST(request: NextRequest) {
  try {
    await connect();
    const { chargeId } = await request.json();
    if (!chargeId) throw new Error("Missing required parameter");
    const currentUserId = getUserIdFromCookie(request);
    const charge = await Charge.findById(chargeId).populate("fees");
    if (!charge) throw new Error("Cannot find charge");
    const amount = charge.fees.reduce(
      (total: number, fee: Fee) => total + fee.amount,
      0,
    );
    const user = await User.findById(currentUserId);
    if (!user) throw new Error("Cannot find user");
    const student = await Student.findOne({ userId: user._id });
    if (!student) throw new Error("Cannot find student");

    if (!student.matricNo) {
      const randomSix = Math.floor(100000 + Math.random() * 900000).toString();
      student.matricNo = `DE/${new Date().getFullYear()}/` + randomSix;
      await student.save();

      await sendMail({
        to: user.email,
        logo: process.env.NEXT_PUBLIC_SCHOOL_LOGO!,
        subject: `Your Student Portal Access Details`,
        intro_text: `Access Your Student Portal`,
        body_text: `
        <p>You can log in to the student portal here:</p>
        <p><a href="${process.env.NEXT_PUBLIC_STUDENT_URL}" target="_blank">${process.env.NEXT_PUBLIC_STUDENT_URL}</a></p>
        <h4>Your Portal Credentials</h4>
        <ul>
        <li><strong>Matriculation Number:</strong> ${`DE/${new Date().getFullYear()}/` + randomSix}</li>
        <li><strong>Password:</strong> &lt;Your Password&gt;</li>
        </ul>
        <p>If you have any questions or need help, please contact our support team at <a href="mailto:${process.env.NEXT_PUBLIC_SCHOOL_EMAIL}">${process.env.NEXT_PUBLIC_SCHOOL_EMAIL}</a>.</p>
        <p>Best regards,<br/>
        The Admissions Office,<br/>
        ${process.env.NEXT_PUBLIC_SCHOOL_NAME}</p>`,
        unsubscribe_url: `${process.env.NEXT_PUBLIC_BASE_URL}/unsubscribe`,
        name: user.fullName,
      });
    }

    const existingTransaction = await Transaction.findOne({
      userId: user._id,
      amount,
      charge: charge._id,
    });
    if (existingTransaction) throw new Error("Duplicate payment detected");
    const transaction = await Transaction.create({
      userId: user._id,
      amount,
      charge: charge._id,
      // status: "Success",
    });
    if (!transaction) throw new Error("Cannot start new transaction");
    const paidAt = new Date().toLocaleString("en-NG", {
      dateStyle: "long",
      timeStyle: "short",
    });
    const receiptUrl = `${process.env.NEXT_PUBLIC_BASE_URL}/me/payments/verify/${transaction.transactionId}`;
    await sendMail({
      to: user.email,
      logo: process.env.NEXT_PUBLIC_SCHOOL_LOGO!,
      subject: `Payment Confirmed: ₦${amount.toLocaleString()}`,
      intro_text: `Thank you for your payment of ₦${amount.toLocaleString()} on ${paidAt}.`,
      body_text: `
      <p> Your transaction ID is ${transaction.transactionId}.</p>
      <p>You can download or print your official receipt here: <a href="${receiptUrl}">View Receipt</a></p>
      <p>In the meantime, if you have any questions or need assistance, just reach out to our support team at <a href="mailto:${process.env.NEXT_PUBLIC_SCHOOL_EMAIL}">${process.env.NEXT_PUBLIC_SCHOOL_EMAIL}</a>.</p>
      <p>We'd love to have you at ${process.env.NEXT_PUBLIC_SCHOOL_NAME}!</p>`,
      unsubscribe_url: "https://z1lms.com/unsubscribe",
      name: user.fullName,
    });
    return NextResponse.json({
      message: "Payment Successful",
      transaction,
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
        .populate("fees")
        .populate("charge");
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
      .populate("fees")
      .populate("charge");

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
