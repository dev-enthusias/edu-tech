import "@/models/Charge";
import "@/models/Fee";
import "@/models/User";
import { v4 as uuidv4 } from "uuid";
import mongoose, { Document, Schema } from "mongoose";

interface ITransactionSchema extends Document {
  transactionId: string;
  charge?: Schema.Types.ObjectId;
  fees?: Schema.Types.ObjectId[];
  userId: Schema.Types.ObjectId;
  amount: string;
  status: "Pending" | "Success" | "Failed";
}

const TransactionSchema = new Schema<ITransactionSchema>(
  {
    transactionId: {
      type: String,
      unique: true,
      default: () => uuidv4(),
    },
    charge: {
      type: Schema.Types.ObjectId,
      ref: "Charge",
    },
    fees: [
      {
        type: Schema.Types.ObjectId,
        ref: "Fee",
      },
    ],
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    amount: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["Pending", "Success", "Failed"],
      default: "Pending",
    },
  },
  { timestamps: true },
);

export default mongoose.models.Transaction ||
  mongoose.model<ITransactionSchema>("Transaction", TransactionSchema);
