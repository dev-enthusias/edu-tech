import { NextRequest, NextResponse } from "next/server";
import { connect } from "@/lib/database";
import Video from "@/models/Video";
import { getUserById, getUserIdFromCookie } from "@/functions/User";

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
    const videos = await Video.find({ publishedStatus: "published" })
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

export async function POST(request: NextRequest) {
  try {
    await connect();
    const userId = getUserIdFromCookie(request);
    const {
      title,
      shortDescription,
      course,
      fileLink,
      coverImage,
      requestedBy,
    } = await request.json();

    const video = await Video.create({
      title,
      shortDescription,
      course,
      fileLink,
      coverImage,
      requestedBy: userId,
      publishedStatus: "unpublished",
    });
    if (!video) throw new Error("Cannot create video");
    return NextResponse.json({ message: "Video requested" }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
