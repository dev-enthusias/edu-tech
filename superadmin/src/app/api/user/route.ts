import { connect } from "@/lib/database";
import User from "@/models/User";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    await connect();
    const userId = request.nextUrl.searchParams.get("userId");
    if (userId) {
      const user = await User.findOne({ _id: userId, verified: true });
      return NextResponse.json({ message: "User found", user });
    }
    const users = await User.find({ verified: true });
    return NextResponse.json({ message: "Users found", users });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
