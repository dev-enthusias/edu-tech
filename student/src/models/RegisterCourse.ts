import "@/models/Student";
import "@/models/Course";
import "@/models/Session";
import "@/models/Semester";
import mongoose, { Document, Model, Schema } from "mongoose";

interface IRegisterCourse extends Document {
  student: Schema.Types.ObjectId;
  session: Schema.Types.ObjectId;
  semester: Schema.Types.ObjectId;
  totalCourseUnits: number;
  coursesStats: {
    courseId: Schema.Types.ObjectId;
    grade: number;
  }[];
}

const RegisterCourseSchema = new Schema<IRegisterCourse>(
  {
    student: {
      type: Schema.Types.ObjectId,
      ref: "Student",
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
    totalCourseUnits: {
      type: Number,
      required: true,
    },
    coursesStats: [
      {
        courseId: {
          type: Schema.Types.ObjectId,
          ref: "Course",
          required: true,
        },
        grade: Number,
      },
    ],
  },
  { timestamps: true },
);

export default (mongoose.models.RegisterCourse as Model<IRegisterCourse>) ||
  mongoose.model<IRegisterCourse>("RegisterCourse", RegisterCourseSchema);
