import { Fee } from "./Fee";

export interface Installment {
  _id: string;
  mainFee: Fee;
  installments: Fee[];
  createdAt: Date & string;
  updatedAt: Date & String;
}

export interface InputInstallment {
  mainFee: string;
  installments: string[];
}
