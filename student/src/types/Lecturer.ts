import { Department } from "./Department";
import { User } from "./User";

export interface Lecturer {
  _id: string;
  userId: User;
  department: Department;
  createdAt: string;
  updatedAt: string;
}
