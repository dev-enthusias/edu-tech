export interface Faculty {
  _id: string;
  name: string;
  createdAt: Date & string;
  updatedAt: Date & String;
}

export interface InputFaculty {
  name: string;
}
