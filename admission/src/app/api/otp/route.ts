import { getUserIdFromCookie } from "@/functions/User";
import { connect } from "@/lib/database";
import { sendMail } from "@/lib/sendMail";
import OTP from "@/models/OTP";
import User from "@/models/User";
import jwt from "jsonwebtoken";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    await connect();
    const currentUserId = getUserIdFromCookie(request);

    const { email, otp } = await request.json();
    if (!email || !otp) throw new Error("Missing required parameters");

    const user = await User.findOne({ _id: currentUserId, email });
    if (!user) throw new Error("Invalid or expired OTP");

    const otpObject = await OTP.findOneAndUpdate(
      { admission: otp },
      { admission: 0 },
      { new: true },
    );
    if (!otpObject) throw new Error("Invalid or expired OTP");

    const otpToken = jwt.sign({ otp }, process.env.AUTH_SECRET!, {
      expiresIn: "30d",
    });

    const response = NextResponse.json(
      {
        message: "Login Authorized",
      },
      { status: 200 },
    );
    response.cookies.set("otpToken", otpToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 9999,
    });
    return response;
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    await connect();
    const currentUserId = getUserIdFromCookie(request);

    const user = await User.findById(currentUserId);
    if (!user) throw new Error("Cannot find user");

    const randomSix = Math.floor(100000 + Math.random() * 900000).toString();
    await OTP.findOneAndUpdate(
      {},
      {
        admission: randomSix,
      },
      {
        upsert: true,
      },
    );

    await sendMail({
      to: process.env.NEXT_PUBLIC_2FA_MAIL!,
      logo: process.env.NEXT_PUBLIC_SCHOOL_LOGO!,
      subject: `ADMISSION PORTAL OTP Code`,
      intro_text: ` `,
      body_text: `
      <p>An OTP code was requested by the Admission Portal Officer ${user.fullName}.</p>
      <p>Your One-Time Password (OTP) is:</p>
      <h2 style="font-size: 28px; margin: 20px 0; color: #333;">${randomSix}</h2>
      <p>Please enter this code to continue with your verification process.</p>
      <p>This code will expire shortly for your security.</p>
      <p>If you didn’t request this code, you can safely ignore this email.</p>
      <p>Need help? Contact us at <a href="mailto:${process.env.NEXT_PUBLIC_SCHOOL_EMAIL}">${process.env.NEXT_PUBLIC_SCHOOL_EMAIL}</a>.</p>`,
      unsubscribe_url: "https://z1lms.com/unsubscribe",
      name: " ",
    });
    return NextResponse.json({ message: "OTP Resent" });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
