import { Department } from "./Department";

export interface Fee {
  _id: string;
  label: string;
  amount: number;
  department?: Department;
  createdAt: Date & string;
  updatedAt: Date & String;
}
export interface InputFee {
  label: string;
  amount: number;
  department?: string;
}
