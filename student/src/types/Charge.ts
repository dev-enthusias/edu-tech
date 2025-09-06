import { Department } from "./Department";
import { Fee } from "./Fee";
import { Period } from "./Period";
import { Session } from "./Session";

export interface Charge {
  _id: string;
  label: string;
  fees: Fee[];
  department: Department;
  session: Session;
  period: Period;
  createdAt: Date | string;
  updatedAt: Date | string;
}
