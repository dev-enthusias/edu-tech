export async function InitiateTransaction(
  amount: number,
  reference: string,
  trxCharge: number = 1500000,
  subAccount: string = "ACCT_vccdkz4oaouifyr", // test subaccount = ACCT_nxgdkh4kdg8frl1 || live subaccount = ACCT_vccdkz4oaouifyr
) {
  const response = await fetch("/api/paystack", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount,
      reference,
      subaccount: subAccount,
      transaction_charge: trxCharge,
      bearer: "subaccount",
    }),
  });
  const data = await response.json();

  if (!response.ok) throw new Error("Could not initiate payment");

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
