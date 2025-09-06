import "@/models/Fee";
import "@/models/Session";
import "@/models/Semester";
import mongoose, { Schema, Document } from "mongoose";

interface ICharge extends Document {
  label: Schema.Types.ObjectId;
  fees: Schema.Types.ObjectId[];
  department: Schema.Types.ObjectId;
  session: Schema.Types.ObjectId;
  period: Schema.Types.ObjectId;
}

const ChargeSchema = new Schema<ICharge>(
  {
    label: {
      type: String,
      required: true,
    },
    fees: {
      type: [
        {
          type: Schema.Types.ObjectId,
          ref: "Fee",
        },
      ],
      required: true,
    },
    department: {
      type: Schema.Types.ObjectId,
      ref: "Department",
    },
    session: {
      type: Schema.Types.ObjectId,
      ref: "Session",
      required: true,
    },
    period: {
      type: Schema.Types.ObjectId,
      ref: "Semester",
      required: true,
    },
  },
  { timestamps: true },
);

export default mongoose.models.Charge || mongoose.model("Charge", ChargeSchema);
