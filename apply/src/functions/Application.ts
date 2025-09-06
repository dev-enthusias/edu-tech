import { InputApplicationData } from "@/types/Application";
import { Fee } from "@/types/Fee";
import { v4 } from "uuid";
import { payFees } from "./Charge";
import { InitiateTransaction } from "./Paystack";
import { toast } from "sonner";

export function validatePersonalInfoForm(
  applicationData: InputApplicationData,
) {
  if (!applicationData.program) throw new Error("Program is required");
  if (!applicationData.dateOfBirth)
    throw new Error("Date of birth is required");
  if (!applicationData.stateOfOrigin)
    throw new Error("State of origin is required");
  if (!applicationData.lga) throw new Error("LGA is required");
  if (!applicationData.contactAddress)
    throw new Error("Contact address is required");
  if (!applicationData.nextOfKin) throw new Error("Next of kin is required");
  if (!applicationData.nextOfKinPhone)
    throw new Error("Next of kin phone is required");
  else if (!/^\d{11}$/.test(applicationData.nextOfKinPhone))
    throw new Error("Phone number must be 11 digits");

  return true;
}

export function validateEducationalInfoForm(
  applicationData: InputApplicationData,
): true {
  // JAMB score
  // if (
  //   applicationData.jambScore === undefined ||
  //   applicationData.jambScore === null ||
  //   applicationData.jambScore.trim() === ""
  // ) {
  //   throw new Error("JAMB score is required");
  // }

  // Secondary (O-Level) results
  if (
    !Array.isArray(applicationData.secondaryResults) ||
    applicationData.secondaryResults.length < 1
  ) {
    throw new Error("At least one set of secondary results is required");
  }

  applicationData.secondaryResults.forEach((result, idx) => {
    const base = `Result Set ${idx + 1}`;
    if (!result.examType) {
      throw new Error(`${base}: examination type is required`);
    }
    if (!result.examNumber) {
      throw new Error(`${base}: examination number is required`);
    }
    if (!result.examYear) {
      throw new Error(`${base}: examination year is required`);
    }

    if (!Array.isArray(result.subjects) || result.subjects.length < 1) {
      throw new Error(`${base}: at least one subject with grade is required`);
    }

    result.subjects.forEach((subj, sidx) => {
      if (!subj.subject || !subj.grade) {
        throw new Error(`All subject name and grade are required in ${base}`);
      }
    });
  });

  // Uploaded documents
  if (
    !Array.isArray(applicationData.documents) ||
    applicationData.documents.length < 1
  ) {
    throw new Error("At least one document must be uploaded");
  }

  applicationData.documents.forEach((doc, didx) => {
    const desc = `Document #${didx + 1}`;
    if (!doc.url) {
      throw new Error(`${desc}: file URL is required`);
    }
    if (!doc.fileType) {
      throw new Error(`${desc}: file type is required`);
    }
  });

  return true;
}

export async function createNewApplication(
  applicationData: InputApplicationData,
  fees: Fee[],
) {
  const tnxId = v4();
  const feeIds = fees.map((f) => f._id);

  // Record Fee - Need Better naming and refactoring
  const {
    amount: amt,
    message: msg,
    transaction: tnx,
  } = await payFees(feeIds, tnxId);

  if (amt) {
    await fetch("/api/application/draft", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...applicationData,
        transaction: tnxId,
        fees,
      }),
    });
    // const aData = await applicationResponse.json();
    // if (!applicationResponse.ok) throw new Error(aData.message);
    // return {
    //   message: msg,
    //   transaction: tnx,
    //   amount: amt,
    // };

    // const paystackPopup = await InitiateTransaction(amt, tnxId);
    // window.location.href = paystackPopup.data.authorization_url;

    window.location.href = `${process.env.NEXT_PUBLIC_BASE_URL}/me/payments/${tnx}/${amt}`;
  }

  // const transactionResponse = await fetch("/api/transaction", {
  //   method: "POST",
  //   headers: {
  //     "Content-Type": "application/json",
  //   },
  //   body: JSON.stringify({ fees }),
  // });
  // console.log(transactionResponse);
  // const transactionData = await transactionResponse.json();
  // if (!transactionResponse.ok) throw new Error("Cannot complete payment");
}

export async function publishDraftApplicationsOrConfirmAcceptancePayment(
  amount: number,
  transactionId: string,
  applicationId?: string,
) {
  const result = await fetch("/api/payment", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ amount, transactionId, applicationId }),
  });
  const data = await result.json();
  if (result.ok) toast.success(data.message);
}

export async function getAllApplication() {
  const response = await fetch("/api/application");
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.applications;
}

export async function getOneApplication(applicationId: string) {
  const response = await fetch(
    `/api/application?applicationId=${applicationId}`,
  );
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.application;
}

export async function payAcceptanceFee(applicationId: string, fee: Fee) {
  const tnxId = v4();
  const transactionResponse = await fetch("/api/transaction/fee", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ fees: [fee], transactionId: tnxId }),
  });
  const transactionData = await transactionResponse.json();
  if (!transactionResponse.ok) throw new Error("Cannot complete payment");

  // const paystackPopup = await InitiateTransaction(
  //   transactionData.amount,
  //   tnxId,
  //   applicationId,
  // );
  // window.location.href = paystackPopup.data.authorization_url;
  window.location.href = `${process.env.NEXT_PUBLIC_BASE_URL}/me/payments/${tnxId}/${transactionData.amount}/${applicationId}`;

  // const applicationResponse = await fetch("/api/application", {
  //   method: "PATCH",
  //   headers: {
  //     "Content-Type": "application/json",
  //   },
  //   body: JSON.stringify({
  //     applicationId,
  //     transaction: transactionData.transactionId,
  //   }),
  // });
  // const aData = await applicationResponse.json();
  // if (!applicationResponse.ok) throw new Error(aData.message);
  // return {
  //   message: aData.message,
  //   transaction: transactionData.transactionId,
  //   amount: transactionData.amount,
  // };
}
