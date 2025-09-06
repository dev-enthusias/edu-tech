export interface Lecturer {
  _id: string;
  userId: string;
  department: string;
  createdAt: string;
  updatedAt: string;
}

export interface InputLecturer {
  userId: string;
  department: string;
}
