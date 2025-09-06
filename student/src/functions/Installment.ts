import { InputInstallment } from "@/types/Installment";

export async function getOneInstallmentFee(mainFee: string) {
  const response = await fetch(`/api/installment?mainFee=${mainFee}`);
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.installment;
}

export async function getAllInstallmentFees() {
  const response = await fetch("/api/fee?installment=false");
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.fees;
}

export async function getAllInstallmentMainFees() {
  const response = await fetch("/api/fee?installment=true");
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.fees;
}

export async function getAllInstallments() {
  const response = await fetch("/api/installment");
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.installments;
}
