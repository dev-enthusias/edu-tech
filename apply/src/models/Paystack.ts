import "@/models/Transaction";
import "@/models/User";
import mongoose, { Document, Schema } from "mongoose";

interface IPaystack extends Document {
  transactionId: Schema.Types.ObjectId; // or reference
  userId: Schema.Types.ObjectId;
  amount: string;
  authorizationUrl: string;
  accessCode: string;
  status: "Pending" | "Success" | "Failed";
}

const PaystackSchema = new Schema<IPaystack>(
  {
    transactionId: {
      // or reference
      type: Schema.Types.ObjectId,
      ref: "Charge",
      required: true,
    },
    authorizationUrl: {
      type: String,
      required: true,
    },
    accessCode: {
      type: String,
      required: true,
    },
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

export default mongoose.models.Paystack ||
  mongoose.model<IPaystack>("Paystack", PaystackSchema);
