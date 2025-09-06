import "@/models/Fee";
import mongoose, { Schema, Document } from "mongoose";

interface IFixedFee extends Document {
  admissionFee: Schema.Types.ObjectId;
  ssceFee: Schema.Types.ObjectId;
  acceptanceFee: Schema.Types.ObjectId;
  portalFee: Schema.Types.ObjectId;
}

const FixedFeeSchema = new Schema<IFixedFee>(
  {
    admissionFee: {
      type: Schema.Types.ObjectId,
      ref: "Fee",
    },
    ssceFee: {
      type: Schema.Types.ObjectId,
      ref: "Fee",
    },
    acceptanceFee: {
      type: Schema.Types.ObjectId,
      ref: "Fee",
    },
    portalFee: {
      type: Schema.Types.ObjectId,
      ref: "Fee",
    },
  },
  { timestamps: true },
);

export default mongoose.models.FixedFee ||
  mongoose.model("FixedFee", FixedFeeSchema);
