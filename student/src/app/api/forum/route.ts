import { NextRequest, NextResponse } from "next/server";
import { connect } from "@/lib/database";
import { getUserIdFromCookie } from "@/functions/User";
import ForumPost from "@/models/ForumPost";
import Lecturer from "@/models/Lecturer";
import Course from "@/models/Course";
import RegisterCourse from "@/models/RegisterCourse";
import Session from "@/models/Session";
import Semester from "@/models/Semester";
import Student from "@/models/Student";
import Notification from "@/models/Notification";

export async function POST(request: NextRequest) {
  try {
    await connect();
    const { title, content, author, course: courseId } = await request.json();

    if (!courseId || !title || !content || !author)
      throw new Error("Missing required fields");

    const forumPost = await ForumPost.create({
      title,
      content,
      author,
      course: courseId,
    });
    if (!forumPost) throw new Error("Cannot make post");

    const userId = getUserIdFromCookie(request);
    const student = await Student.findOne({ userId }).populate("userId");
    const activeSession = await Session.findOne({ isActive: true });
    const activeSemester = await Semester.findOne({ isActive: true });
    const course = await Course.findById(courseId).populate("lecturer");
    if (student && activeSession && activeSemester) {
      const otherMembersOfForum = await RegisterCourse.find({
        session: activeSession._id,
        semester: activeSemester._id,
        "coursesStats.courseId": courseId,
      }).populate("student");
      const members = otherMembersOfForum.map(
        (member) => (member.student as any).userId,
      );
      members.push((course.lecturer as any).userId);
      await Promise.all([
        members
          .filter((m) => m.toString() !== userId)
          .map((m) =>
            Notification.create({
              userId: m,
              title: "New Forum Post",
              description: `${(student.userId as any).fullName} has posted on the forum`,
              link: `/dashboard/forums/${courseId}`,
              type: "Forum",
            }),
          ),
      ]);
    }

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
