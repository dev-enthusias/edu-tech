export async function InitiateTransaction(
  amount: number,
  reference: string,
  applicationId?: string,
) {
  const response = await fetch("/api/paystack", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount,
      reference,
      subaccount: "ACCT_vccdkz4oaouifyr",
      transaction_charge: 1500000,
      bearer: "subaccount",
      applicationId,
    }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error("Could not initiate payment");
  // console.log("data", data);
  return data.paystackData;
}

export async function VerifyTransaction(amount: number, reference: string) {
  const response = await fetch(
    `/api/paystack?amount=${amount}&reference=${reference}`,
  );
  const data = await response.json();
  if (!response.ok) throw new Error("Could not verify payment");
  return data;
}

export async function MockVerifyTransaction(amount: number, reference: string) {
  const response = await fetch(
    `/api/transaction/mock?amount=${amount}&reference=${reference}`,
  );
  const data = await response.json();
  if (!response.ok) throw new Error("Could not verify payment");
  return data;
}
