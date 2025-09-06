import { getUserIdFromCookie } from "@/functions/User";
import { connect } from "@/lib/database";
import Notification from "@/models/Notification";
import Student from "@/models/Student";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    await connect();

    const currentUserId = getUserIdFromCookie(request);
    const student = await Student.findOne({ userId: currentUserId });
    if (!student) throw new Error("Cannot find student");

    const notifications = await Notification.countDocuments({
      userId: currentUserId,
      status: "Not Seen",
    });

    return NextResponse.json({ message: "Notifications found", notifications });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
