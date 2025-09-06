import "@/models/Course";
import "@/models/Session";
import "@/models/Semester";
import "@/models/Student";
import "@/models/Submission";
import mongoose, { Schema, Model, Document } from "mongoose";

interface IStudentResult extends Document {
  course: Schema.Types.ObjectId;
  session: Schema.Types.ObjectId;
  semester: Schema.Types.ObjectId;
  student: Schema.Types.ObjectId;
  submissions: Schema.Types.ObjectId[];
  blankAssessments: {
    assessmentType: string;
    name: string;
    score: number;
  }[];
  isPublished: boolean;
}

const StudentResultSchema = new Schema<IStudentResult>(
  {
    course: {
      type: Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    session: {
      type: Schema.Types.ObjectId,
      ref: "Session",
      required: true,
    },
    semester: {
      type: Schema.Types.ObjectId,
      ref: "Semester",
      required: true,
    },
    student: {
      type: Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },
    submissions: {
      type: [
        {
          type: Schema.Types.ObjectId,
          ref: "Submission",
          required: true,
        },
      ],
      index: true,
    },
    blankAssessments: [
      {
        assessmentType: {
          type: String,
          required: true,
        },
        name: {
          type: String,
          required: true,
        },
        score: {
          type: Number,
          required: true,
        },
      },
    ],
    isPublished: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

export default (mongoose.models.StudentResult as Model<IStudentResult>) ||
  mongoose.model<IStudentResult>("StudentResult", StudentResultSchema);
