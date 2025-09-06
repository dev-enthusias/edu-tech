import { Course } from "./Course";
import { Period } from "./Period";
import { Session } from "./Session";
import { Student } from "./Student";
import { Submission } from "./Submission";

export interface StudentResult {
  _id: string;
  course: Course;
  session: Session;
  semester: Period;
  student: Student;
  submissions: Submission[];
  blankAssessments: {
    assessmentType: string;
    name: string;
    score: number;
  }[];
  isPublished: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface InputStudentResult {
  course: string;
  session: string;
  semester: string;
  student: string;
  submissions: string[];
  blankAssessments: {
    assessmentType: string;
    name: string;
    score: number;
  }[];
  isPublished: boolean;
}
