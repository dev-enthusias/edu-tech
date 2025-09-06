import "@/models/User";
import "@/models/Department";
import mongoose, { Document, Schema } from "mongoose";

interface IStudent extends Document {
  userId: Schema.Types.ObjectId;
  department: Schema.Types.ObjectId;
  level: number;
  cgpa: number;
  regNo: string;
  matricNo: string;
}

const StudentSchema = new Schema<IStudent>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    department: {
      type: Schema.Types.ObjectId,
      ref: "Department",
      required: true,
    },
    level: {
      type: Number,
      default: 100,
    },
    cgpa: {
      type: Number,
      default: 5.0,
    },
    regNo: {
      type: String,
      // required: true,
      unique: true,
    },
    matricNo: {
      type: String,
      // required: true,
      unique: true,
    },
  },
  { timestamps: true },
);

export default mongoose.models.Student ||
  mongoose.model("Student", StudentSchema);
