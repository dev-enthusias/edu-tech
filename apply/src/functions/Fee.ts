import { getAllFixedFees } from "./FixedFee";

export async function getRegisterationCharge() {
  const response = await fetch("/api/charge");
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.charge;
}

export async function getRegisterationFees() {
  const fixedFees = await getAllFixedFees();
  return [fixedFees.admissionFee, fixedFees.ssceFee];
}

export async function getAcceptanceFee() {
  const fixedFees = await getAllFixedFees();
  return fixedFees.acceptanceFee;
}
