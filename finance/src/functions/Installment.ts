import { InputInstallment } from "@/types/Installment";

export async function addInstallment(installment: InputInstallment) {
  const response = await fetch("/api/installment", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(installment),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.message;
}

export async function getAllInstallmentFees() {
  const response = await fetch("/api/fee?installment=true");
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.fees;
}

export async function getAllInstallmentMainFees() {
  const response = await fetch("/api/fee?installmentable=true");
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

export async function editInstallment(
  installmentId: string,
  installment: InputInstallment,
) {
  const response = await fetch("/api/installment", {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ ...installment, installmentId }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.message;
}
