import "@/models/Course";
import "@/models/Session";
import "@/models/Semester";
import "@/models/GradeScheme";
import mongoose, { Schema, Model, Document } from "mongoose";

interface IAssessment extends Document {
  assessmentName: string;
  assessmentType: Schema.Types.ObjectId;
  course: Schema.Types.ObjectId;
  submissionDeadline: Date;
  isTimed: boolean;
  secondPerQuestion?: number;
  semester: Schema.Types.ObjectId;
  session: Schema.Types.ObjectId;
  isPublished: boolean;
}

const AssessmentSchema = new Schema<IAssessment>(
  {
    assessmentName: {
      type: String,
      required: true,
    },
    assessmentType: {
      type: Schema.Types.ObjectId,
      required: true,
    },
    course: {
      type: Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    submissionDeadline: {
      type: Date,
      required: true,
    },
    isTimed: {
      type: Boolean,
      required: true,
    },
    secondPerQuestion: Number,
    semester: {
      type: Schema.Types.ObjectId,
      ref: "Semester",
      required: true,
    },
    session: {
      type: Schema.Types.ObjectId,
      ref: "Session",
      required: true,
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

export default (mongoose.models.Assessment as Model<IAssessment>) ||
  mongoose.model<IAssessment>("Assessment", AssessmentSchema);
