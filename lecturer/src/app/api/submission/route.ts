import { connect } from "@/lib/database";
import Question from "@/models/Question";
import RegisterCourse from "@/models/RegisterCourse";
import Semester from "@/models/Semester";
import Session from "@/models/Session";
import Submission from "@/models/Submission";
import { Schema } from "mongoose";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    await connect();
    const {
      submissionId,
      grade,
    }: {
      submissionId: string;
      grade: {
        questionId: string;
        isCorrect: boolean;
        score: number;
      }[];
    } = await request.json();

    if (!submissionId || !Array.isArray(grade)) {
      throw new Error("Missing required parameters");
    }

    const submission = await Submission.findById(submissionId);
    if (!submission) throw new Error("Submission not found");

    const question = await Question.findOne({
      assessmentId: submission.assessmentId,
    });
    if (!question) throw new Error("Cannot find question");

    grade.forEach(({ questionId, isCorrect, score }) => {
      const ans = submission.answers.find(
        (a: any) => a.questionId.toString() === questionId,
      );
      if (ans) {
        ans.isCorrect = isCorrect;
        ans.score = score;
      } else {
        submission.answers.push({
          questionId: new Schema.Types.ObjectId(questionId),
          answerText: "",
          isCorrect,
          score,
        });
      }
    });

    submission.totalScore = question.questions.reduce(
      (total: number, question: any) => {
        if (question && typeof question.mark === "number")
          return total + question.mark;
        return total;
      },
      0,
    );
    submission.scoreEarned = submission.answers.reduce(
      (sum: number, ans: any) => sum + Number(ans.score ?? 0),
      0,
    );
    await submission.save();
    return NextResponse.json(
      {
        message: "Grades saved successfully",
      },
      { status: 200 },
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

    const courseId = request.nextUrl.searchParams.get("courseId");
    if (courseId) {
      const semester = await Semester.findOne({ isActive: true });
      if (!semester) throw new Error("Semester not found");
      const session = await Session.findOne({ isActive: true });
      if (!session) throw new Error("Session not found");
      const registered = await RegisterCourse.find({
        session: session._id,
        semester: semester._id,
        "coursesStats.courseId": courseId,
      });
      const studentIds = registered.map((reg) => reg.student);
      const submissions = await Submission.find({
        studentId: { $in: studentIds },
      })
        .populate({
          path: "assessmentId",
          match: {
            semester: semester._id,
            session: session._id,
            course: courseId,
          },
        })
        .populate({ path: "studentId", populate: "userId" });
      const assessmentIds = submissions
        .filter((submission) => submission.assessmentId)
        .map((sub) => sub.assessmentId._id);

      const question = await Question.find({
        assessmentId: { $in: assessmentIds },
      });
      return NextResponse.json({
        message: "Submission found",
        submissions: submissions.filter(
          (submission) => submission.assessmentId,
        ),
        question,
      });
    }

    const submissionId = request.nextUrl.searchParams.get("submissionId");
    if (submissionId) {
      const submission = await Submission.findById(submissionId)
        .populate("assessmentId")
        .populate({ path: "studentId", populate: "userId" });
      return NextResponse.json({ message: "Submission found", submission });
    }

    const assessmentId = request.nextUrl.searchParams.get("assessmentId");
    if (!assessmentId) throw new Error("Missing required parameters");
    const submissions = await Submission.find({ assessmentId })
      .populate("assessmentId")
      .populate({ path: "studentId", populate: "userId" });
    return NextResponse.json({ message: "Submissions found", submissions });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
