import { User } from "./User";

export interface Notification {
  _id: string;
  userId: User;
  title: string;
  description: string;
  type: "Assessment" | "Reminder" | "Forum" | "Announcement" | "Result";
  link: string;
  status: "Seen" | "Not Seen";
  createdAt: Date | string;
  updatedAt: Date | string;
}
