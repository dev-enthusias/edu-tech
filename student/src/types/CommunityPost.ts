import { User } from "./User";

export interface CommunityComment {
  _id: string;
  author: User;
  comment: string;
  createdAt: Date;
}

export interface CommunityPost {
  _id: string;
  author: User;
  slug: string;
  title: string;
  category: string;
  summary: string;
  description: string;
  image: string;
  comments: CommunityComment[];
  likes: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface InputCommunityComment {
  slug: string;
  comment: string;
}

export interface InputCommunityPost {
  title: string;
  category: string;
  summary: string;
  description: string;
  image: string;
}
