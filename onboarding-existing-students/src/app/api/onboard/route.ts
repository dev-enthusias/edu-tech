import { connect } from "@/lib/database";
import User from "@/models/User";
import Student from "@/models/Student";
import { NextRequest, NextResponse } from "next/server";
import { sendMail } from "@/lib/sendMail";
import { genSalt } from "bcryptjs";
import { hash } from "bcryptjs";

export async function POST(req: NextRequest) {
  await connect();

  try {
    const { fullName, email, phone, matricNo, department } = await req.json();

    if (!fullName || !email || !phone || !matricNo || !department) {
      return NextResponse.json(
        { message: "All fields are required" },
        { status: 400 },
      );
    }

    const existingUser = await User.findOne({ email, verified: false });
    if (!existingUser) {
      return NextResponse.json(
        {
          message:
            "Cannot find incomplete registration. Your registration has likely already been completed",
        },
        { status: 400 },
      );
    }
    const existingStudent = await Student.findOne({ userId: existingUser._id });
    if (!existingStudent) {
      return NextResponse.json(
        { message: "Cannot find Student" },
        { status: 400 },
      );
    }

    const salt = await genSalt(10);
    const password = await hash(phone, salt);
    const user = await User.findOneAndUpdate(
      { email },
      { fullName, phone, password, role: "Student", verified: true },
      { new: true },
    );

    if (!user) {
      return NextResponse.json(
        { message: "Cannot update user" },
        { status: 400 },
      );
    }

    await sendMail({
      to: email,
      logo: process.env.NEXT_PUBLIC_SCHOOL_LOGO!,
      subject: `🎉 Registration Successful - Your Login Details`,
      intro_text: ``,
      body_text: `
    <p>Dear ${fullName},</p>
    <p>Your registration was successful.</p>

    <p>Your login credentials are:</p>
    <ul>
      <li><strong>Matric No:</strong> ${matricNo}</li>
      <li><strong>Password:</strong> ${phone}</li>
    </ul>

    <p>You can access your student portal here:
      <a href="${process.env.NEXT_PUBLIC_STUDENT_URL}" target="_blank">
        ${process.env.NEXT_PUBLIC_STUDENT_URL}
      </a>
    </p>

    <h4>Important Security Notice:</h4>
    <p>For your safety, please change your password immediately after logging in to protect your account.</p>

    <p>If you have any questions or need assistance, feel free to contact us at
      <a href="mailto:${process.env.NEXT_PUBLIC_SCHOOL_EMAIL}">
        ${process.env.NEXT_PUBLIC_SCHOOL_EMAIL}
      </a>
    </p>

    <p>Regards,<br>
    <b>Admissions Office</b><br>
    ${process.env.NEXT_PUBLIC_SCHOOL_NAME}</p>
  `,
      unsubscribe_url: `${process.env.NEXT_PUBLIC_BASE_URL}/unsubscribe`,
      name: fullName,
    });

    return NextResponse.json(
      { message: "Student onboarded successfully" },
      { status: 201 },
    );
  } catch (error) {
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
