import { connect } from "@/lib/database";
import User from "@/models/User";
import { User as IUser, LoginUser } from "@/types/User";
import { compare } from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import OTP from "@/models/OTP";
import { sendMail } from "@/lib/sendMail";

export async function POST(request: NextRequest) {
  try {
    await connect();

    const user: LoginUser = await request.json();
    if (!user.email || !user.password)
      throw new Error("Missing required fields");

    const foundActivatedUser = await User.findOne({
      email: { $regex: `^${user.email}$`, $options: "i" },
      role: "Admissions Officer",
      verified: true,
    });
    if (!foundActivatedUser) throw new Error("Cannot find account");
    const isPasswordValid = await compare(
      user.password,
      foundActivatedUser.password,
    );
    if (!isPasswordValid) throw new Error("Invalid email or password");

    const userData: IUser = {
      _id: foundActivatedUser._id,
      fullName: foundActivatedUser.fullName,
      email: foundActivatedUser.email,
      phone: foundActivatedUser.phone,
      photo: foundActivatedUser.photo,
      createdAt: foundActivatedUser.createdAt,
      updatedAt: foundActivatedUser.updatedAt,
    };

    const token = jwt.sign(userData, process.env.AUTH_SECRET!, {
      expiresIn: "30d",
    });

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
      <p>An OTP code was requested by the Admission Portal Officer ${foundActivatedUser.fullName}.</p>
      <p>Your One-Time Password (OTP) is:</p>
      <h2 style="font-size: 28px; margin: 20px 0; color: #333;">${randomSix}</h2>
      <p>Please enter this code to continue with your verification process.</p>
      <p>This code will expire shortly for your security.</p>
      <p>If you didn’t request this code, you can safely ignore this email.</p>
      <p>Need help? Contact us at <a href="mailto:${process.env.NEXT_PUBLIC_SCHOOL_EMAIL}">${process.env.NEXT_PUBLIC_SCHOOL_EMAIL}</a>.</p>`,
      unsubscribe_url: "https://z1lms.com/unsubscribe",
      name: " ",
    });

    const response = NextResponse.json(
      {
        message: "Login successful",
        user: userData,
      },
      { status: 200 },
    );
    response.cookies.set("token", token, {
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
