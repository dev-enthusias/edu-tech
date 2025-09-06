import { Course } from "./Course";
import { Period } from "./Period";
import { Session } from "./Session";
import { Student } from "./Student";

export interface RegisterCourse {
  _id: string;
  student: Student;
  session: Session;
  semester: Period;
  totalCourseUnits: number;
  coursesStats: {
    courseId: Course;
    grade: number;
  }[];
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface InputRegisterCourse {
  student: string;
  session: string;
  semester: string;
  totalCourseUnits: number;
  coursesStats: {
    courseId: string;
  }[];
}
