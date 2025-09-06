import { NextRequest, NextResponse } from "next/server";
import { connect } from "@/lib/database";
import { getUserIdFromCookie } from "@/functions/User";
import ForumPost from "@/models/ForumPost";
import Lecturer from "@/models/Lecturer";
import { ForumPost as IForumPost } from "@/types/ForumPost";
import Semester from "@/models/Semester";
import Session from "@/models/Session";
import RegisterCourse from "@/models/RegisterCourse";
import Notification from "@/models/Notification";

export async function POST(request: NextRequest) {
  try {
    await connect();
    const { title, content, author, course } = await request.json();

    if (!course || !title || !content || !author)
      throw new Error("Missing required fields");

    const forumPost = await ForumPost.create({
      title,
      content,
      author,
      course,
    });
    if (!forumPost) throw new Error("Cannot make post");

    const activeSemester = await Semester.findOne({ isActive: true });
    if (!activeSemester) throw new Error("No active semester");
    const activeSession = await Session.findOne({ isActive: true });
    if (!activeSession) throw new Error("No active session");

    const userId = getUserIdFromCookie(request);
    const lecturer = await Lecturer.findOne({ userId }).populate("userId");
    if (!lecturer) throw new Error("Cannot find lecturer");
    const registeredStudents = await RegisterCourse.find({
      session: activeSession._id,
      semester: activeSemester._id,
      "coursesStats.courseId": course,
    }).populate("student");
    const studentIds = registeredStudents.map((s) => (s.student as any).userId);
    await Promise.all([
      studentIds.map((s) =>
        Notification.create({
          userId: s,
          title: "New Forum Post",
          description: `${(lecturer.userId as any).fullName} has posted on the forum`,
          link: `/dashboard/forum/${course}`,
          type: "Forum",
        }),
      ),
    ]);

    return NextResponse.json({ message: "Post sent" }, { status: 201 });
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
    const courseId = request.nextUrl.searchParams.get("courseId");
    if (!courseId) throw new Error("Missing required parameters");
    const forumPosts = await ForumPost.find({ course: courseId }).populate(
      "author",
    );
    return NextResponse.json({
      message: "Forum found successfully",
      forumPosts,
    });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    await connect();
    const currentUserId = getUserIdFromCookie(request);
    const { postId, like, pin, voteType } = await request.json();

    if (!postId)
      throw new Error("Missing required fields or invalid vote type");

    if (
      typeof like === "boolean" &&
      like &&
      voteType &&
      ["up", "down"].includes(voteType)
    ) {
      const forumPost = await ForumPost.findById(postId);
      if (!forumPost) throw new Error("Cannot find post");

      const existingVote = forumPost.votes.find(
        (vote: { type: "up" | "down"; userId: string }) =>
          vote.userId.toString() === currentUserId,
      );

      if (!existingVote) {
        forumPost.votes.push({ type: voteType, userId: currentUserId });
      } else if (existingVote.type === voteType) {
        forumPost.votes = forumPost.votes.filter(
          (vote: { type: "up" | "down"; userId: string }) =>
            vote.userId.toString() !== currentUserId,
        );
      } else {
        // Opposite vote exists: switch type
        existingVote.type = voteType;
      }

      await forumPost.save();
    }

    if (typeof pin === "boolean" && pin) {
      const lecturer = await Lecturer.findOne({ userId: currentUserId });
      if (!lecturer) throw new Error("Cannot perform this action");
      const forumPost = await ForumPost.findById(postId);
      if (!forumPost) throw new Error("Cannot find post");
      forumPost.pinned = !forumPost.pinned;
      await forumPost.save();
    }

    return NextResponse.json({ message: "Post updated" });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
