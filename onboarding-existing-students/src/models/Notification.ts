import "@/models/User";
import "@/models/Transaction";
import mongoose, { Document, Schema } from "mongoose";

interface INotification extends Document {
  userId: Schema.Types.ObjectId;
  sender: Schema.Types.ObjectId;
  courseId: Schema.Types.ObjectId;
  title: string;
  description: string;
  type: "Assessment" | "Reminder" | "Forum" | "Announcement" | "Result";
  link: string;
  status: "Seen" | "Not Seen";
}

const NotificationSchema = new Schema<INotification>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    sender: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    courseId: {
      type: Schema.Types.ObjectId,
      ref: "Course",
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    link: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      required: true,
      enum: ["Assessment", "Reminder", "Forum", "Announcement", "Result"],
    },
    status: {
      type: String,
      enum: ["Seen", "Not Seen"],
      default: "Not Seen",
    },
  },
  { timestamps: true },
);

export default mongoose.models.Notification ||
  mongoose.model<INotification>("Notification", NotificationSchema);
