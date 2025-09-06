export async function payCharge(chargeId: string) {
  const response = await fetch("/api/transaction", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ chargeId }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return {
    message: data.message,
    transaction: data.transaction.transactionId,
    amount: data.amount,
  };
}

export async function payFee(feeId: string, transactionId?: string) {
  const tnxResponse = await fetch("/api/transaction/fee", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ feeId, transactionId }),
  });
  const tnxData = await tnxResponse.json();
  if (!tnxResponse.ok) throw new Error(tnxData.message);
  return {
    message: tnxData.message,
    transaction: tnxData.transaction.transactionId,
    amount: tnxData.amount,
  };
}

export async function getAllCharges() {
  const response = await fetch("/api/charge");
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.charges;
}

export async function checkForDebt() {
  const response = await fetch("/api/charge/debt");
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.debts;
}
