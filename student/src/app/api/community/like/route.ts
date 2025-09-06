import { NextRequest, NextResponse } from "next/server";
import { connect } from "@/lib/database";
import CommunityPost from "@/models/CommunityPost";
import { getUserIdFromCookie } from "@/functions/User";

export async function PATCH(request: NextRequest) {
  try {
    await connect();
    const slug = request.nextUrl.searchParams.get("slug");
    if (!slug) throw new Error("Missing required fields");
    const userId = getUserIdFromCookie(request);
    const post = await CommunityPost.findOne({ slug });
    if (!post) throw new Error("Post not found");

    if (!post.likes.includes(userId)) {
      post.likes.push(userId);
    } else {
      post.likes = post.likes.filter((like: any) => like.toString() !== userId);
    }
    await post.save();

    return NextResponse.json({ message: "Post liked successfully" });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
