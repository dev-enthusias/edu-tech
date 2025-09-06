import { NextRequest, NextResponse } from "next/server";
import { connect } from "@/lib/database";
import Video from "@/models/Video";
import { getUserIdFromCookie } from "@/functions/User";
import Student from "@/models/Student";
import Course from "@/models/Course";

export async function GET(request: NextRequest) {
  try {
    await connect();
    const videoId = request.nextUrl.searchParams.get("videoId");
    if (videoId) {
      const video = await Video.findById(videoId)
        .populate({ path: "course", populate: "departmentId" })
        .populate("requestedBy");
      if (!video) throw new Error("Video not found");
      return NextResponse.json({ message: "Video found", video });
    }
    const currentUserId = getUserIdFromCookie(request);
    const student = await Student.findOne({ userId: currentUserId });
    if (!student) throw new Error("Cannot find student");
    const courses = await Course.find({ departmentId: student.department });
    const courseIds = courses.map((c) => c._id);
    const videos = await Video.find({
      course: { $in: courseIds },
      publishedStatus: "published",
    })
      .populate({ path: "course", populate: "departmentId" })
      .populate("requestedBy");
    return NextResponse.json({ message: "Videos found", videos });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
