import { NextRequest, NextResponse } from "next/server";
import { connect } from "@/lib/database";
import CommunityPost from "@/models/CommunityPost";

export async function GET(request: NextRequest) {
  try {
    await connect();

    let communityPosts = await CommunityPost.aggregate([
      { $sample: { size: 3 } },
    ]).exec();

    communityPosts = await CommunityPost.populate(communityPosts, [
      { path: "author" },
      { path: "comments.author" },
    ]);

    return NextResponse.json({
      message: "Posts found",
      communityPosts,
    });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
