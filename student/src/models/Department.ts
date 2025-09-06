import "@/models/Faculty";
import mongoose from "mongoose";

interface IDepartment extends mongoose.Document {
  facultyId: mongoose.Schema.Types.ObjectId;
  name: string;
  maxLevels: number;
  programTitle: string;
  createdAt: Date;
  updatedAt: Date;
}

const DepartmentSchema = new mongoose.Schema(
  {
    facultyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Faculty",
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    maxLevels: {
      type: Number,
      required: true,
    },
    programTitle: {
      type: String,
      required: true,
    },
  },
  { timestamps: true },
);

export default mongoose.models.Department ||
  mongoose.model<IDepartment>("Department", DepartmentSchema);
