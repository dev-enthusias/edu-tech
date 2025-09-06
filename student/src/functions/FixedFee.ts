export async function getAllFixedFees() {
  const response = await fetch("/api/fixedFee");
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.fixedFee;
}
