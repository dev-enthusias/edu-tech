import "@/models/Assessment";
import mongoose, { Schema, Model, Document } from "mongoose";

interface IQuestion extends Document {
  assessmentId: Schema.Types.ObjectId;
  questions: {
    questionText: string;
    questionType: "Objective" | "Theory";
    file?: {
      url: String;
      fileType: String;
    };
    mark: number;
    correctAnswer: string;
    wrongAnswers: string[];
  }[];
}

interface IQuestionModel extends Model<IQuestion> {
  getTotalMarks: () => number;
}

const QuestionSchema = new Schema<IQuestion>(
  {
    assessmentId: {
      type: Schema.Types.ObjectId,
      ref: "Assessment",
      required: true,
    },
    questions: {
      type: [
        {
          type: {
            questionText: {
              type: String,
              required: true,
            },
            questionType: {
              type: String,
              required: true,
              enum: ["Objective", "Theory"],
              default: "Objective",
            },
            file: {
              url: String,
              fileType: String,
            },
            mark: {
              type: Number,
              required: true,
            },
            correctAnswer: String,
            wrongAnswers: [String],
          },
        },
      ],
      index: true,
    },
  },
  { timestamps: true },
);

QuestionSchema.methods.getTotalMarks = function (): number {
  if (!this.questions || !Array.isArray(this.questions)) return 0;
  return this.questions.reduce((total: number, question: any) => {
    if (question && typeof question.mark === "number")
      return total + question.mark;
    return total;
  }, 0);
};

export default (mongoose.models.Question as IQuestionModel) ||
  mongoose.model<IQuestion, IQuestionModel>("Question", QuestionSchema);
