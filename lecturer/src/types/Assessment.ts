import { Course } from "./Course";
import { AssessmentType } from "./GradeScheme";
import { Period } from "./Period";
import { Session } from "./Session";

export interface Assessment {
  _id: string;
  assessmentName: string;
  assessmentType: AssessmentType & string;
  course: Course;
  submissionDeadline: Date;
  isTimed: boolean;
  secondPerQuestion?: number;
  semester: Period;
  session: Session;
  isPublished: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface InputAssessment {
  assessmentName: string;
  assessmentType: string;
  course: string;
  submissionDeadline: string;
  isTimed: boolean;
  secondPerQuestion?: number;
}
