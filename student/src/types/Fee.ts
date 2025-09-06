import { Department } from "./Department";
import { Session } from "./Session";

export interface Fee {
  _id: string;
  label: string;
  amount: number;
  department?: Department;
  session: Session;
  fixedFee: boolean;
  installmentable: boolean;
  installment: boolean;
  createdAt: Date & string;
  updatedAt: Date & String;
}
export interface InputFee {
  label: string;
  amount: number;
  department?: string;
  session: string;
  fixedFee: boolean;
  installmentable: boolean;
  installment: boolean;
}
