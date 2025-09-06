import { User } from "./User";

export interface Student {
  _id: string;
  userId: User;
  department: string;
  level: number;
  cgpa: number;
  createdAt: Date & string;
  updatedAt: Date & string;
}
