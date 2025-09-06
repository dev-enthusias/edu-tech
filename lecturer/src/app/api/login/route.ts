import { connect } from "@/lib/database";
import User from "@/models/User";
import { User as IUser, LoginUser } from "@/types/User";
import { compare } from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import Lecturer from "@/models/Lecturer";

export async function POST(request: NextRequest) {
  try {
    await connect();

    const user: LoginUser = await request.json();
    if (!user.email || !user.password)
      throw new Error("Missing required fields");

    const foundActivatedUser = await User.findOne({
      email: { $regex: `^${user.email}$`, $options: "i" },
      role: "Lecturer",
      verified: true,
    });
    if (!foundActivatedUser) throw new Error("Cannot find account");
    const isPasswordValid = await compare(
      user.password,
      foundActivatedUser.password,
    );
    if (!isPasswordValid) throw new Error("Invalid email or password");
    const lecturer = await Lecturer.findOne({ userId: foundActivatedUser._id });
    if (!lecturer) throw new Error("Cannot find lecturer");
    const token = jwt.sign(lecturer.toObject(), process.env.AUTH_SECRET!, {
      expiresIn: "30d",
    });
    const response = NextResponse.json(
      {
        message: "Login successful",
        lecturer,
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
