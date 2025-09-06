import { connect } from "@/lib/database";
import { NextRequest, NextResponse } from "next/server";
import User from "@/models/User";

export async function GET(request: NextRequest) {
  try {
    await connect();

    const userId = request.nextUrl.searchParams.get("userId");
    if (!userId) throw new Error("Missing required fields");

    const user = await User.findById(userId);
    if (!user) throw new Error("Cannot find user");
    return NextResponse.json({ message: "User found", user });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
