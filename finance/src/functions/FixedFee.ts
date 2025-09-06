import { InputFixedFee } from "@/types/FixedFee";

export async function setFixedFee(fixedFee: InputFixedFee) {
  const response = await fetch("/api/fixedFee", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(fixedFee),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.message;
}

export async function getAllFixedFees() {
  const response = await fetch("/api/fixedFee");
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.fixedFee;
}
