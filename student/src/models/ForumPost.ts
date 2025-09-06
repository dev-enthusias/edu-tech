import "@/models/User";
import mongoose from "mongoose";

const ForumPostSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    pinned: {
      type: Boolean,
      default: false,
    },
    votes: {
      type: [
        {
          type: {
            type: String,
            enum: ["up", "down"],
          },
          userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
          },
        },
      ],
    },
  },
  { timestamps: true },
);

export default mongoose.models.ForumPost ||
  mongoose.model("ForumPost", ForumPostSchema);
