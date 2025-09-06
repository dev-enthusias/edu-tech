import { connect } from "@/lib/database";
import Notification from "@/models/Notification";
import { NextRequest, NextResponse } from "next/server";
import { getUserIdFromCookie } from "@/functions/User";
import Student from "@/models/Student";
import RegisterCourse from "@/models/RegisterCourse";

export async function POST(request: NextRequest) {
  try {
    await connect();
    const { title, description, courseId } = await request.json();
    const currentUserId = getUserIdFromCookie(request);
    if (!currentUserId) throw new Error("User not authenticated");

    const registeredStudents = await RegisterCourse.find({
      "coursesStats.courseId": courseId,
    });

    const studentIds = registeredStudents.map((student) => student.student);
    const students = await Student.find({ _id: { $in: studentIds } });
    const userIds = students.map((student) => student.userId);

    const notifications = userIds.map((userId) => ({
      userId,
      sender: currentUserId,
      courseId,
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

export async function GET(request: NextRequest) {
  try {
    await connect();
    const userId = getUserIdFromCookie(request);
    if (!userId) throw new Error("User not authenticated");

    const notifications = await Notification.find({ userId })
      .sort({ createdAt: -1 })
      .populate("userId");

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
