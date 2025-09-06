import { InputCharge } from "@/types/Charge";

export async function addNewCharge(charge: InputCharge) {
  const response = await fetch("/api/charge", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(charge),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.message;
}

export async function getAllCharges() {
  const response = await fetch("/api/charge");
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.charges;
}

export async function editCharge(chargeId: string, charge: InputCharge) {
  const response = await fetch("/api/charge", {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ ...charge, chargeId }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.message;
}
