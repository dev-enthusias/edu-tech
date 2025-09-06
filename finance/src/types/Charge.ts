import { Department } from "./Department";
import { Fee } from "./Fee";
import { Period } from "./Period";
import { Session } from "./Session";

export interface Charge {
  _id: string;
  label: string;
  fees: string[];
  session: Session;
  period: Period;
  department?: Department;
  createdAt: Date | string;
}

export interface InputCharge {
  label: string;
  fees: string[];
  department?: string;
  session: string;
  period: string;
}
