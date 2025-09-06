import { connect } from "@/lib/database";
import Session from "@/models/Session";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    await connect();
    const sessions = await Session.find();
    return NextResponse.json({ message: "Sessions found", sessions });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
