import { getUserIdFromCookie } from "@/functions/User";
import { connect } from "@/lib/database";
import Assessment from "@/models/Assessment";
import GradeScheme from "@/models/GradeScheme";
import Notification from "@/models/Notification";
import RegisterCourse from "@/models/RegisterCourse";
import Semester from "@/models/Semester";
import Session from "@/models/Session";
import Student from "@/models/Student";
import Submission from "@/models/Submission";
import { AssessmentType } from "@/types/GradeScheme";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    await connect();
    const currentUserId = getUserIdFromCookie(request);
    const student = await Student.findOne({ userId: currentUserId }).populate(
      "userId",
    );
    if (!student) throw new Error("Cannot find student");
    const { assessmentId, answers } = await request.json();
    if (!assessmentId || !answers)
      throw new Error("Missing required parameters");
    const submission = await Submission.create({
      assessmentId,
      studentId: student._id,
      answers,
    });
    if (!submission) throw new Error("Cannot submit right now");

    const assessment = await Assessment.findById(assessmentId).populate({
      path: "course",
      populate: {
        path: "lecturer",
      },
    });

    if (assessment)
      await Notification.create({
        userId: ((assessment.course as any).lecturer as any).userId,
        title: "New Assessment Submission",
        description: `${(student.userId as any).fullName} has submitted an assessment for ${assessment.assessmentName}`,
        link: `/dashboard/assessments/${assessmentId}/submissions/${submission._id}`,
        type: "Assessment",
      });

    return NextResponse.json(
      { message: "Assessment submitted" },
      { status: 201 },
    );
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
    const currentUserId = getUserIdFromCookie(request);
    const student = await Student.findOne({ userId: currentUserId });
    if (!student) throw new Error("Cannot find student");

    const semester = await Semester.findOne({ isActive: true });
    if (!semester) throw new Error("Cannot find active semester");
    const session = await Session.findOne({ isActive: true });
    if (!session) throw new Error("Cannot find active session");
    const registeredCourse = await RegisterCourse.findOne({
      student: student._id,
      session: session._id,
      semester: semester._id,
    });
    if (!registeredCourse) throw new Error("No registered course");
    const registeredCourseIds = registeredCourse.coursesStats.map(
      (cs) => cs.courseId,
    );

    const gradeScheme = await GradeScheme.findOne({
      department: student.department,
      level: student.level,
      semester: semester._id,
    });
    if (!gradeScheme) throw new Error("Cannot find grading scheme");

    const assessmentId = request.nextUrl.searchParams.get("assessmentId");
    if (assessmentId) {
      const assessment = await Assessment.findOne({
        _id: assessmentId,
        course: { $in: registeredCourseIds },
        isPublished: true,
      })
        .populate({
          path: "course",
          populate: {
            path: "lecturer",
            populate: "userId",
          },
        })
        .populate("semester")
        .populate("session");
      if (!assessment) throw new Error("Cannot find Assessment");

      const populatedCourse = assessment.course as any;
      if (!populatedCourse) throw new Error("Cannot find Course");
      const gradeScheme = await GradeScheme.findOne({
        level: populatedCourse.level,
        department: populatedCourse.departmentId,
        semester: populatedCourse.semesterId,
      });
      if (!gradeScheme) throw new Error("Cannot find grading scheme");
      const assessmentType = gradeScheme.assessmentTypes.find(
        (assessmentType: AssessmentType) =>
          assessmentType._id.toString() ===
          (assessment.assessmentType as any).toString(),
      );
      if (!assessmentType) throw new Error("Cannot find assessment");
      return NextResponse.json({
        message: "Assessment found",
        assessment: { ...assessment.toObject(), assessmentType },
      });
    }
    const assessments = await Assessment.find({
      course: { $in: registeredCourseIds },
      isPublished: true,
    })
      .populate("course")
      .populate("semester")
      .populate("session");

    const assessmentWithType = await Promise.all(
      assessments.map(async (assessment) => {
        const populatedCourse = assessment.course as any;
        if (!populatedCourse)
          return { ...assessment.toObject(), assessmentType: null };
        const gradeScheme = await GradeScheme.findOne({
          level: populatedCourse.level,
          department: populatedCourse.departmentId,
          semester: populatedCourse.semesterId,
        });
        if (!gradeScheme)
          return { ...assessment.toObject(), assessmentType: null };
        const assessmentType = gradeScheme.assessmentTypes.find(
          (assessmentType: AssessmentType) =>
            assessmentType._id.toString() ===
            (assessment.assessmentType as any).toString(),
        );
        if (!assessmentType)
          return { ...assessment.toObject(), assessmentType: null };

        return { ...assessment.toObject(), assessmentType };
      }),
    );
    return NextResponse.json({
      message: "Assessments found",
      assessments: assessmentWithType.filter(
        (assessment) => assessment.assessmentType,
      ),
    });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
