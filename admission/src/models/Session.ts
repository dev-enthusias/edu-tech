import mongoose, { Schema, Document, Model } from "mongoose";

interface ISession extends Document {
  name: string;
  isActive: boolean;
}

const SessionSchema = new Schema<ISession>(
  {
    name: {
      type: String,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

export default mongoose.models.Session ||
  mongoose.model<ISession>("Session", SessionSchema);
