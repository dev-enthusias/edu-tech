export async function getAllFee() {
  const response = await fetch("/api/fee");
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.fees;
}

export async function payFee(feeId: string) {
  const response = await fetch("/api/transaction/fee", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ feeId }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return {
    message: data.message,
    transaction: data.transaction.transactionId,
    amount: data.amount,
  };
}

export async function checkForDebt() {
  const response = await fetch("/api/fee/debt");
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.debtList;
}
