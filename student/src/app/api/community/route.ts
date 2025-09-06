import { NextRequest, NextResponse } from "next/server";
import { connect } from "@/lib/database";
import slugify from "slugify";
import CommunityPost from "@/models/CommunityPost";
import {
  InputCommunityComment,
  InputCommunityPost,
} from "@/types/CommunityPost";
import { getUserIdFromCookie } from "@/functions/User";

export async function POST(request: NextRequest) {
  try {
    await connect();
    const { title, category, description, summary, image } =
      (await request.json()) as InputCommunityPost;
    if (!title || !category || !description || !summary || !image)
      throw new Error("Missing required fields");

    const baseSlug = slugify(title, { lower: true, strict: true });
    let uniqueSlug = baseSlug;
    let counter = 0;

    while (await CommunityPost.findOne({ slug: uniqueSlug })) {
      counter++;
      uniqueSlug = `${baseSlug}-${counter}`;
    }
    const userId = getUserIdFromCookie(request);
    const communityPost = {
      title,
      category,
      summary,
      description,
      image,
      author: userId,
      slug: uniqueSlug,
    };

    const postData = await CommunityPost.create(communityPost);
    if (!postData) throw new Error("Cannot publish post");

    return NextResponse.json({ message: "Post published" }, { status: 201 });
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
    const slug = request.nextUrl.searchParams.get("slug");
    if (slug) {
      const communityPost = await CommunityPost.findOne({ slug })
        .populate("author")
        .populate("comments.author");
      if (!communityPost) throw new Error("Post not found");
      return NextResponse.json({
        message: "Post found",
        communityPost,
      });
    }

    const communityPosts = await CommunityPost.find()
      .sort({ createdAt: -1 })
      .populate("author")
      .populate("comments.author");
    return NextResponse.json({
      message: "Community posts found",
      communityPosts,
    });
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
    const { comment, slug } = (await request.json()) as InputCommunityComment;
    if (!comment || !slug) throw new Error("Missing required fields");

    const post = await CommunityPost.findOne({ slug });
    if (!post) throw new Error("Community post not found.");
    const userId = getUserIdFromCookie(request);
    post.comments.push({
      author: userId,
      comment,
    });
    await post.save();

    return NextResponse.json({
      message: "Comment published",
    });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
