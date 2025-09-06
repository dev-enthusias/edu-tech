import { Course } from "./Course";
import { User } from "./User";

export interface ForumPost {
  _id: string;
  title: string;
  content: string;
  author: User;
  course: Course;
  pinned: boolean;
  votes: {
    type: "up" | "down";
    userId: User;
  }[];
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface InputForumPost {
  title: string;
  content: string;
  author: string;
  course: string;
}
