import "@/models/Assessment";
import "@/models/Student";
import mongoose, { Schema, Model, Document } from "mongoose";

interface ISubmission extends Document {
  assessmentId: Schema.Types.ObjectId;
  studentId: Schema.Types.ObjectId;
  answers: {
    questionId: Schema.Types.ObjectId;
    answerText: string;
    file?: {
      url: String;
      fileType: String;
    };
    isCorrect?: Boolean;
    score?: Number;
  }[];
}

const SubmissionSchema = new Schema(
  {
    assessmentId: {
      type: Schema.Types.ObjectId,
      ref: "Assessment",
      required: true,
    },
    studentId: {
      type: Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },
    answers: {
      type: [
        {
          type: {
            questionId: {
              type: Schema.Types.ObjectId,
              required: true,
            },
            answerText: {
              type: String,
              required: true,
            },
            file: {
              url: String,
              fileType: String,
            },
            isCorrect: Boolean,
            score: Number,
          },
        },
      ],
      index: true,
    },
  },
  { timestamps: true },
);

export default (mongoose.models.Submission as Model<ISubmission>) ||
  mongoose.model<ISubmission>("Submission", SubmissionSchema);
