export interface Question {
  _id: string;
  assessmentId: string;
  questions: {
    _id: string;
    questionText: string;
    questionType: "Objective" | "Theory";
    file?: {
      url: string;
      fileType: string;
    };
    mark: number;
    answers: string[];
  }[];
  createdAt: Date | string;
  updatedAt: Date | string;
}
