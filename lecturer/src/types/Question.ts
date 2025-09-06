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
    correctAnswer: string;
    wrongAnswers: string[];
  }[];
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface InputQuestion {
  assessmentId: string;
  questions: {
    questionText: string;
    questionType: "Objective" | "Theory";
    file?: {
      url: string;
      fileType: string;
    };
    mark: number;
    correctAnswer: string;
    wrongAnswers: string[];
  }[];
}
