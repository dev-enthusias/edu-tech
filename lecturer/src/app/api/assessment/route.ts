import { getUserIdFromCookie } from "@/functions/User";
import { connect } from "@/lib/database";
import Assessment from "@/models/Assessment";
import Course from "@/models/Course";
import GradeScheme from "@/models/GradeScheme";
import Lecturer from "@/models/Lecturer";
import Notification from "@/models/Notification";
import Question from "@/models/Question";
import RegisterCourse from "@/models/RegisterCourse";
import Semester from "@/models/Semester";
import Session from "@/models/Session";
import { InputAssessment } from "@/types/Assessment";
import { AssessmentType } from "@/types/GradeScheme";
import { InputQuestion } from "@/types/Question";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    await connect();
    const { assessment, question } = (await request.json()) as {
      assessment: InputAssessment;
      question: InputQuestion;
    };

    if (!assessment || !question) throw new Error("Missing required parameter");
    if (question.questions.length === 0)
      throw new Error("Atleast one question is required");
    const activeSemester = await Semester.findOne({ isActive: true });
    if (!activeSemester) throw new Error("No active semester");
    const activeSession = await Session.findOne({ isActive: true });
    if (!activeSession) throw new Error("No active session");

    const newAssessment = await Assessment.create({
      ...assessment,
      semester: activeSemester._id,
      session: activeSession._id,
    });
    if (!newAssessment) throw new Error("Cannot create assessment");

    question.assessmentId = newAssessment._id as string;

    const newQuestion = await Question.create(question);
    if (!newQuestion) throw new Error("Cannot add questions");

    return NextResponse.json(
      { message: "Assessment created" },
      { status: 201 },
    );
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 400 },
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    await connect();

    // Not yet doing anything...
    const activeSession = await Session.findOne({ isActive: true });
    if (!activeSession) throw new Error("No active session");

    const assessmentId = request.nextUrl.searchParams.get("assessmentId");
    if (assessmentId) {
      const assessment =
        await Assessment.findById(assessmentId).populate("course");
      if (!assessment) throw new Error("Cannot find assessment");

      const course = await Course.findById(assessment.course._id);
      if (!course) throw new Error("Cannot find course");
      const gradeScheme = await GradeScheme.findOne({
        level: course.level,
        department: course.departmentId,
        semester: course.semesterId,
      });
      if (!gradeScheme) throw new Error("Cannot find grade scheme");
      const assessmentType = gradeScheme.assessmentTypes.find(
        (assessmentType: AssessmentType) =>
          assessmentType._id.toString() ===
          assessment.assessmentType.toString(),
      );
      if (!assessmentType) throw new Error("Cannot find assessment type");

      return NextResponse.json({
        message: "Assessment found",
        assessment: { ...assessment.toObject(), assessmentType },
      });
    }

    const currentUserId = getUserIdFromCookie(request);
    const lecturer = await Lecturer.findOne({ userId: currentUserId });
    if (!lecturer) throw new Error("Cannot find lecturer");

    const courses = await Course.find({ lecturer: lecturer._id });
    const courseIds = courses.map((course) => course._id);

    const assessments = await Assessment.find({
      course: { $in: courseIds },
    }).populate("course");

    const assessmentWithType = await Promise.all(
      assessments.map(async (assessment) => {
        const course = await Course.findById(assessment.course._id);
        if (!course) return { ...assessment.toObject(), assessmentType: null };
        const gradeScheme = await GradeScheme.findOne({
          level: course.level,
          department: course.departmentId,
          semester: course.semesterId,
        });
        if (!gradeScheme)
          return { ...assessment.toObject(), assessmentType: null };
        const assessmentType = gradeScheme.assessmentTypes.find(
          (assessmentType: AssessmentType) =>
            assessmentType._id.toString() ===
            assessment.assessmentType.toString(),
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
      { error: (error as Error).message },
      { status: 400 },
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await connect();
    const {
      assessmentId,
      assessment: inputAssessment,
      questionId,
      question: inputQuestion,
    } = (await request.json()) as {
      assessmentId: string;
      assessment: InputAssessment;
      questionId: string;
      question: InputQuestion;
    };

    if (!assessmentId || !inputAssessment || !inputQuestion || !questionId)
      throw new Error("Missing required parameter");

    const assessment = await Assessment.findOne({
      _id: assessmentId,
      isPublished: false,
    });
    if (!assessment) throw new Error("Cannot find assessment");

    const question = await Question.findById(questionId);
    if (!question) throw new Error("Cannot find question");

    const activeSemester = await Semester.findOne({ isActive: true });
    if (!activeSemester) throw new Error("No active semester");
    const activeSession = await Session.findOne({ isActive: true });
    if (!activeSession) throw new Error("No active session");

    assessment.assessmentName = inputAssessment.assessmentName;
    assessment.assessmentType = inputAssessment.assessmentType;
    assessment.course = inputAssessment.course;
    assessment.submissionDeadline = inputAssessment.submissionDeadline;
    assessment.isTimed = inputAssessment.isTimed;
    assessment.secondPerQuestion = inputAssessment.secondPerQuestion;
    assessment.semester = activeSemester._id;
    assessment.session = activeSession._id;

    question.questions.forEach((q, i) => {
      const src = inputQuestion.questions[i];
      if (!src) return;

      q.questionText = src.questionText;
      q.questionType = src.questionType;
      q.mark = src.mark;
      q.correctAnswer = src.correctAnswer;

      src.wrongAnswers.forEach((ans, j) => {
        q.wrongAnswers[j] = ans;
      });

      if (src.file?.url && src.file.fileType) {
        q.file = { url: src.file.url, fileType: src.file.fileType };
      }
    });

    await Promise.all([assessment.save(), question.save()]);

    return NextResponse.json({ message: "Assessment updated" });
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 400 },
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    await connect();
    const { assessmentId } = await request.json();
    if (!assessmentId) throw new Error("Missing required parameter");
    const assessment = await Assessment.findByIdAndUpdate(
      assessmentId,
      { isPublished: true },
      { new: true },
    );
    if (!assessment) throw new Error("Cannot find Assessment");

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
      "coursesStats.courseId": assessment.course,
    }).populate("student");
    const studentIds = registeredStudents.map((s) => (s.student as any).userId);
    await Promise.all([
      studentIds.map((s) =>
        Notification.create({
          userId: s,
          title: "New Assessment Published",
          description: `${(lecturer.userId as any).fullName} has published a new assessment check it out`,
          link: `/dashboard/assessments/${assessmentId}`,
          type: "Assessment",
        }),
      ),
    ]);
    return NextResponse.json({ message: "Assessment Published" });
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 400 },
    );
  }
}
