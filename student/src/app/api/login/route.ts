import { connect } from "@/lib/database";
import User from "@/models/User";
import { LoginUser } from "@/types/User";
import { compare } from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import Student from "@/models/Student";

export async function POST(request: NextRequest) {
  try {
    await connect();

    const user: LoginUser = await request.json();
    if (!user.email || !user.password)
      throw new Error("Missing required fields");

    let foundActivatedUser = null;

    const s = await Student.findOne({
      $or: [
        {
          matricNo: { $regex: `^${user.email}$`, $options: "i" },
        },
        {
          regNo: { $regex: `^${user.email}$`, $options: "i" },
        },
      ],
    }).populate("department");

    if (!s) {
      const foundUser = await User.findOne({
        email: { $regex: `^${user.email}$`, $options: "i" },
        role: "Student",
        verified: true,
      });
      if (!foundUser) throw new Error("Invalid login details");
      foundActivatedUser = foundUser;
    } else {
      foundActivatedUser = await User.findOne({
        _id: s.userId,
        role: "Student",
        verified: true,
      });
    }
    if (!foundActivatedUser) throw new Error("Invalid login details");
    const isPasswordValid = await compare(
      user.password,
      foundActivatedUser.password,
    );
    if (!isPasswordValid) throw new Error("Invalid login details");
    const student = await Student.findOne({
      userId: foundActivatedUser._id,
    }).populate("department");
    if (!student) throw new Error("Invalid login details");
    const token = jwt.sign(student.toObject(), process.env.AUTH_SECRET!, {
      expiresIn: "30d",
    });
    const response = NextResponse.json(
      {
        message: "Login successful",
        student,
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
