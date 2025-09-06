import mongoose, { Schema, Document } from "mongoose";
import "./Department";

interface IFee extends Document {
  label: string;
  amount: number;
  department?: Schema.Types.ObjectId;
}

const FeeSchema = new Schema<IFee>(
  {
    label: {
      type: String,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    department: {
      type: Schema.Types.ObjectId,
      ref: "Department",
    },
  },
  { timestamps: true },
);

export default mongoose.models.Fee || mongoose.model("Fee", FeeSchema);
