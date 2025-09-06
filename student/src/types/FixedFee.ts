import { Fee } from "./Fee";

export interface FixedFee {
  _id: string;
  admissionFee: Fee;
  ssceFee: Fee;
  acceptanceFee: Fee;
  portalFee: Fee;
  createdAt: Date & string;
  updatedAt: Date & String;
}

export interface InputFixedFee {
  admissionFee: string;
  ssceFee: string;
  acceptanceFee: string;
  portalFee: string;
}
