import { User } from "./User";

export interface Message {
  _id: string;
  receiver: User;
  sender: User;
  content: string;
  createdAt: Date | string;
}

export interface Conversation {
  _id: string;
  participant: User;
  lastMessage: string;
  createdAt: Date | string;
}
