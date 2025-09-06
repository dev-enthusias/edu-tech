// app/api/notification/route.ts

import { NextRequest, NextResponse } from "next/server";
import { connect } from "@/lib/database";
import Notification from "@/models/Notification";
import { getUserIdFromCookie } from "@/functions/User";
import Student from "@/models/Student";

export async function GET(request: NextRequest) {
  try {
    await connect();

    const currentUserId = getUserIdFromCookie(request);
    const student = await Student.findOne({ userId: currentUserId });
    if (!student) throw new Error("Cannot find student");

    const notifications = await Notification.find({
      userId: currentUserId,
    }).sort({ createdAt: -1 });

    return NextResponse.json({ message: "Notifications found", notifications });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await connect();

    const currentUserId = getUserIdFromCookie(request);

    // Safely parse JSON; if no body, default to empty object
    let body: { notificationId?: string } = {};
    try {
      body = await request.json();
    } catch {
      // no body sent, proceed to mark all
    }

    const { notificationId } = body;

    if (notificationId) {
      const updatedNotification = await Notification.findOneAndUpdate(
        { _id: notificationId, userId: currentUserId },
        { status: "Seen" },
        { new: true },
      );

      if (!updatedNotification) {
        throw new Error("Notification not found");
      }

      return NextResponse.json({ message: "Notification marked as read" });
    } else {
      // No ID => mark all unseen notifications as read
      await Notification.updateMany(
        { userId: currentUserId, status: "Not Seen" },
        { status: "Seen" },
      );
      return NextResponse.json({ message: "Notifications marked as read" });
    }
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
