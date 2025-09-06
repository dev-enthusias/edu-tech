import { Lecturer } from "./Lecturer";
import { Period } from "./Period";

export interface Course {
  _id: string;
  name: string;
  code: string;
  units: string;
  level: string;
  lecturer: Lecturer;
  departmentId: string;
  semesterId: Period;
  createdAt: string;
  updatedAt: string;
}
