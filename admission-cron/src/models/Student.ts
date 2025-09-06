import mongoose, { Document, Schema } from "mongoose";

interface IStudent extends Document {
  userId: Schema.Types.ObjectId;
  matricNo: string;
  department: Schema.Types.ObjectId;
  level: number;
}

const StudentSchema = new Schema<IStudent>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    matricNo: {
      type: String,
      unique: true,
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
  },
  { timestamps: true },
);

StudentSchema.pre("findOneAndUpdate", function (next) {
  const update = this.getUpdate() as any;
  if (update.matricNo && !/\d{6}$/.test(update.matricNo)) {
    const randomSix = Math.floor(100000 + Math.random() * 900000).toString();
    update.matricNo = update.matricNo + randomSix;
    this.setUpdate(update);
  }
  next();
});

export default mongoose.models.Student ||
  mongoose.model("Student", StudentSchema);
