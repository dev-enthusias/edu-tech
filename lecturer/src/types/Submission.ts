import { Assessment } from "./Assessment";
import { Student } from "./Student";

export interface Submission {
  _id: string;
  assessmentId: Assessment;
  studentId: Student;
  scoreEarned?: number;
  totalScore?: number;
  answers: {
    _id: string;
    questionId: string;
    answerText: string;
    file?: {
      url: string;
      fileType: string;
    };
    isCorrect?: boolean;
    score?: number;
  }[];
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface InputSubmission {
  assessmentId: string;
  studentId: string;
  answers: {
    questionId: string;
    answerText: string;
    file?: {
      url: string;
      fileType: string;
    };
    isCorrect?: boolean;
    score?: number;
  }[];
}
