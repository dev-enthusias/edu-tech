import "@/models/User";
import "@/models/Department";
import mongoose, { Document, Model, Schema } from "mongoose";

interface IStudent extends Document {
  userId: Schema.Types.ObjectId;
  department: Schema.Types.ObjectId;
  matricNo: string;
  regNo: string;
  level: number;
  cgpa: number;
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
    matricNo: {
      type: String,
      default: undefined, // ensures field is omitted if not set
    },
    regNo: {
      type: String,
      unique: true,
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
  },
  { timestamps: true },
);

StudentSchema.index(
  { matricNo: 1 },
  {
    unique: true,
    partialFilterExpression: { matricNo: { $exists: true, $ne: null } },
  },
);

StudentSchema.pre("findOneAndUpdate", function (next) {
  const update = this.getUpdate() as any;
  if (
    update.regNo &&
    update.regNo === update.userId.toString() &&
    !/\d{9}$/.test(update.regNo)
  ) {
    // const randomSix = Math.floor(100000 + Math.random() * 900000).toString();
    // update.matricNo = update.matricNo + randomSix;
    const randomNine = Math.floor(
      100000000 + Math.random() * 900000000,
    ).toString();
    update.regNo = randomNine;
    this.setUpdate(update);
  }
  next();
});

export default (mongoose.models.Student as Model<IStudent>) ||
  mongoose.model<IStudent>("Student", StudentSchema);
