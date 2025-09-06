import mongoose, { Schema, Document } from "mongoose";

interface ICampus extends Document {
  campusName: string;
  shortCode: string;
  location: string;
}

const CampusNameSchema = new Schema<ICampus>(
  {
    campusName: {
      type: String,
      required: true,
    },
    shortCode: {
      type: String,
      unique: true,
      required: true,
    },
    location: {
      type: String,
      required: true,
    },
  },
  { timestamps: true },
);

export default mongoose.models.Campus ||
  mongoose.model<ICampus>("Campus", CampusNameSchema);
