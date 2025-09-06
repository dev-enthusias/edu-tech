import "@/models/Department";
import "@/models/Session";
import mongoose, { Schema, Document } from "mongoose";

interface IFee extends Document {
  label: string;
  amount: number;
  department: Schema.Types.ObjectId;
  session: Schema.Types.ObjectId;
  fixedFee: Boolean;
  installmentable: Boolean;
  installment: Boolean;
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
    session: {
      type: Schema.Types.ObjectId,
      ref: "Session",
    },
    fixedFee: {
      type: Boolean,
      default: false,
    },
    installmentable: {
      type: Boolean,
      default: false,
    },
    installment: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

export default mongoose.models.Fee || mongoose.model("Fee", FeeSchema);
