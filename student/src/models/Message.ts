import "@/models/User";
import mongoose, { Document, Schema } from "mongoose";

export interface IMessage extends Document {
  content: string;
  sender: Schema.Types.ObjectId;
  receiver: Schema.Types.ObjectId;
}

const MessageSchema = new Schema<IMessage>(
  {
    content: {
      type: String,
      required: true,
      trim: true,
    },
    sender: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    receiver: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

export default mongoose.models.Message ||
  mongoose.model<IMessage>("Message", MessageSchema);
