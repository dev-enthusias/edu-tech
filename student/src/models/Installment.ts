import "./Fee";
import mongoose, { Schema } from "mongoose";

const InstallmentSchema = new Schema(
  {
    mainFee: {
      type: Schema.Types.ObjectId,
      ref: "Fee",
      required: true,
      unique: true,
    },
    installments: [
      {
        type: Schema.Types.ObjectId,
        ref: "Fee",
      },
    ],
  },
  { timestamps: true },
);

export default mongoose.models.Installment ||
  mongoose.model("Installment", InstallmentSchema);
