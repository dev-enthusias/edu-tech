import { Assessment } from "./Assessment";
import { AssessmentType } from "./GradeScheme";
import { Student } from "./Student";

export interface Submission {
  _id: string;
  assessmentId: Assessment;
  scoreEarned?: number;
  totalScore?: number;
  studentId: Student;
  answers: {
    _id: string;
    questionId: string;
    answerText: string;
    file?: {
      url: string;
      fileType: string;
    };
    isCorrect?: Boolean;
    score?: Number;
  }[];
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface InputSubmission {
  assessmentId: string;
  answers: {
    questionId: string;
    answerText: string;
    file?: {
      url: string;
      fileType: string;
    };
  }[];
}
