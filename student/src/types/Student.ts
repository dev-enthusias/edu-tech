import { Department } from "./Department";
import { User } from "./User";

export interface Student {
  _id: string;
  userId: User;
  department: Department;
  level: string;
  matricNo: string;
  regNo: string;
  cgpa: number;
  createdAt: Date & string;
  updatedAt: Date & string;
}

export interface StudentState {
  user: Student | null;
  setUser: (user: Student) => void;
  clearUser: () => void;
  loadUserFromCookie: () => Promise<void>;
  logout: () => Promise<void>;
}
