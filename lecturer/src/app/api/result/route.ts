import { getUserIdFromCookie } from "@/functions/User";
import { connect } from "@/lib/database";
import Lecturer from "@/models/Lecturer";
import Notification from "@/models/Notification";
import RegisterCourse from "@/models/RegisterCourse";
import Semester from "@/models/Semester";
import Session from "@/models/Session";
import StudentResult from "@/models/StudentResult";
import { InputStudentResult } from "@/types/StudentResult";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    await connect();
    const {
      results,
      course,
    }: { results?: InputStudentResult[]; course: string } =
      await request.json();

    if (!Array.isArray(results) || results.length === 0)
      throw new Error("No student results provided");

    const activeSemester = await Semester.findOne({ isActive: true });
    if (!activeSemester) throw new Error("No active semester");
    const activeSession = await Session.findOne({ isActive: true });
    if (!activeSession) throw new Error("No active session");

    const upserted = await Promise.all(
      results.map(async (res) => {
        const filter = {
          student: res.student,
          course: res.course,
          semester: activeSemester._id,
          session: activeSession._id,
        };
        const update = {
          ...filter,
          submissions: res.submissions || [],
          blankAssessments: res.blankAssessments || [],
          isPublished: true,
        };
        return StudentResult.findOneAndUpdate(filter, update, {
          new: true,
          upsert: true,
        });
      }),
    );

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
          title: "New Result",
          description: `${(lecturer.userId as any).fullName} has published your result`,
          link: `/dashboard/results/${course}`,
          type: "Result",
        }),
      ),
    ]);
    return NextResponse.json({
      message: `${upserted.length} student result(s) created or updated successfully`,
    });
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
    if (!courseId) throw new Error("Missing required parameter");

    const results = await StudentResult.find({ course: courseId })
      .populate("student")
      .populate("session")
      .populate("semester")
      .populate("submissions");

    return NextResponse.json({ message: "Results found", results });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
