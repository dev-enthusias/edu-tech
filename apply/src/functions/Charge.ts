export async function getRegisterationCharge() {
  const response = await fetch("/api/charge");
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.charge;
}

export async function getRegisterationFees() {
  const response = await fetch("/api/fee?registration=true");
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.fees;
}

export async function getAcceptanceFee() {
  const response = await fetch("/api/fee?acceptance=true");
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.fee;
}

export async function payFees(fees: string[], transactionId?: string) {
  const tnxResponse = await fetch("/api/transaction/fee", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ fees, transactionId }),
  });
  const tnxData = await tnxResponse.json();
  if (!tnxResponse.ok) throw new Error(tnxData.message);
  return {
    message: tnxData.message,
    transaction: tnxData.transaction.transactionId,
    amount: tnxData.amount,
  };
}
