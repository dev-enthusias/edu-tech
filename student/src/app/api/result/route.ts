import { connect } from "@/lib/database";
import Assessment from "@/models/Assessment";
import Course from "@/models/Course";
import GradeScheme from "@/models/GradeScheme";
import Question from "@/models/Question";
import Semester from "@/models/Semester";
import Session from "@/models/Session";
import StudentResult from "@/models/StudentResult";
import { AssessmentType } from "@/types/GradeScheme";
import { Question as IQuestion } from "@/types/Question";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    await connect();
    const studentId = request.nextUrl.searchParams.get("studentId");
    if (!studentId) throw new Error("Missing required parameter");

    const results = await StudentResult.find({ student: studentId })
      .populate("course")
      .populate("student")
      .populate("session")
      .populate("semester")
      .populate({
        path: "submissions",
        populate: {
          path: "assessmentId",
          populate: "course",
        },
      });

    const questions: IQuestion[] = [];
    const enhancedResults = await Promise.all(
      results.map(async (resultDoc) => {
        const result = resultDoc.toObject();

        const submissionsWithType = await Promise.all(
          result.submissions.map(async (submission: any) => {
            const assessmentDoc = submission.assessmentId;
            if (!assessmentDoc) {
              return { ...submission, assessmentType: null };
            }
            const assessment = await Assessment.findById(assessmentDoc._id)
              .populate({
                path: "course",
                populate: { path: "lecturer", populate: "userId" },
              })
              .populate("semester")
              .populate("session");
            if (!assessment) {
              return { ...submission, assessmentType: null };
            }
            const question = await Question.findOne({
              assessmentId: assessmentDoc._id,
            })
              .select("-questions.correctAnswer -questions.wrongAnswers")
              .lean();
            if (!question) {
              return { ...submission, assessmentType: null };
            }
            questions.push(question as unknown as IQuestion);

            const gradeScheme = await GradeScheme.findOne({
              level: (assessment.course as any).level,
              department: (assessment.course as any).departmentId,
              semester: (assessment.course as any).semesterId,
            });
            if (!gradeScheme) {
              return { ...submission, assessmentType: null };
            }
            const assessmentType = gradeScheme.assessmentTypes.find(
              (type: AssessmentType) =>
                type._id.toString() ===
                (assessment.assessmentType as any).toString(),
            );

            return {
              ...submission,
              courseAssessmentTypes: {
                course: resultDoc.course,
                assessmentTypes: gradeScheme.assessmentTypes,
              },
              assessmentId: { ...submission.assessmentId, assessmentType },
            };
          }),
        );

        return {
          ...result,
          submissions: submissionsWithType.filter(
            (sub) => sub.assessmentId.assessmentType,
          ),
        };
      }),
    );

    return NextResponse.json({
      message: "Results found",
      results: enhancedResults,
      questions,
    });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
