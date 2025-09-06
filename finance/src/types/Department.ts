import { Faculty } from "./Faculty";

export interface Department {
  _id: string;
  facultyId: Faculty;
  name: string;
  maxLevels: number;
  programTitle: string;
  createdAt: Date & string;
  updatedAt: Date & String;
}

export interface InputDepartment {
  name: string;
  facultyId: string;
  maxLevels: number;
  programTitle: string;
}
