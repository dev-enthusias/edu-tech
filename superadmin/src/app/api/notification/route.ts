import { connect } from "@/lib/database";
import Notification from "@/models/Notification";
import User from "@/models/User";
import { NextRequest, NextResponse } from "next/server";
import { getUserIdFromCookie } from "@/functions/User";

export async function POST(request: NextRequest) {
  try {
    await connect();
    const { title, description, target } = await request.json();
    const senderId = getUserIdFromCookie(request);
    if (!senderId) throw new Error("User not authenticated");

    let users = [];
    if (target === "all") {
      users = await User.find();
    } else {
      users = await User.find({ role: target });
    }

    const userIds = users.map((user) => user._id);

    const notifications = userIds.map((userId) => ({
      userId,
      sender: senderId,
      title,
      description,
      type: "Announcement",
      link: "/dashboard/notifications",
    }));

    await Notification.insertMany(notifications);

    return NextResponse.json({ message: "Announcement sent" });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
