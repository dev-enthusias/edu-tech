import { Charge } from "./Charge";
import { Fee } from "./Fee";
import { Transaction } from "./Transactions";

export interface Debt {
  fee: Fee;
  transaction: Transaction | null;
}
