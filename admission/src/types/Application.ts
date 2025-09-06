import { User } from "@/types/User";
import { Transaction } from "./Transactions";
import { Fee } from "./Fee";
import { Department } from "./Department";
import { Campus } from "./Campus";

export interface Application {
  _id: string;
  userId: User;
  campus: Campus;
  program: Department;
  dateOfBirth: string;
  stateOfOrigin: string;
  lga: string;
  contactAddress: string;
  nextOfKin: string;
  nextOfKinPhone: string;
  // jambScore: string;
  secondaryResults: {
    _id: string;
    examType: string;
    examNumber: string;
    examYear: string;
    subjects: {
      _id: string;
      subject: string;
      grade: string;
    }[];
  }[];
  documents: {
    _id: string;
    url: string;
    fileType: string;
    description: string;
  }[];
  termsAccepted: boolean;
  status: "Pending" | "Accepted" | "Rejected";
  createdAt: string;
  transaction: Transaction;
  acceptanceFee: {
    transaction: Transaction;
    paidOn: Date;
    deadline: Date;
  };
}
