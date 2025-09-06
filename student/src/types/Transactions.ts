import { Charge } from "./Charge";
import { Fee } from "./Fee";
import { User } from "./User";

export interface Transaction {
  _id: string;
  transactionId: string;
  userId: User;
  fees?: Fee[];
  charge?: Charge;
  amount: string;
  status: "Pending" | "Success" | "Failed";
  createdAt: Date & string;
  updatedAt: Date & string;
}
