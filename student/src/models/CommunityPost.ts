import mongoose, { Document, Schema } from "mongoose";

interface ICommunityComment {
  author: Schema.Types.ObjectId;
  comment: string;
  createdAt: Date;
}

interface ICommunityPost extends Document {
  author: Schema.Types.ObjectId;
  slug: string;
  title: string;
  category: string;
  summary: string;
  description: string;
  image: string;
  comments: ICommunityComment[];
  likes: Schema.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const CommunityPostSchema = new mongoose.Schema<ICommunityPost>(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
    },
    title: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
    summary: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    image: {
      type: String,
      required: true,
    },
    comments: [
      {
        author: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
        comment: {
          type: String,
          required: true,
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  { timestamps: true },
);

export default mongoose.models.CommunityPost ||
  mongoose.model("CommunityPost", CommunityPostSchema);
