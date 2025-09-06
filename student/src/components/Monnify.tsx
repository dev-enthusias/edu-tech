"use client";
import { useCallback } from "react";
import Script from "next/script";
import { Button } from "./ui/button";
import { v4 as uuid4 } from "uuid";

declare global {
  interface Window {
    MonnifySDK?: {
      initialize: (options: any) => void;
    };
  }
}

export default function MonnifyPayment({
  amount,
  customerFullName,
  customerEmail,
  paymentDescription = "",
  handleSuccessfulPayment,
  isLoading = false,
  children,
}: {
  amount: number;
  customerFullName: string;
  customerEmail: string;
  paymentDescription: string;
  handleSuccessfulPayment: (tnxId: string) => void;
  isLoading: boolean;
  children: React.ReactNode;
}) {
  const handlePayment = useCallback(() => {
    if (!window.MonnifySDK) {
      console.error("Try again");
      return;
    }

    window.MonnifySDK.initialize({
      amount,
      currency: "NGN",
      reference: uuid4(),
      customerFullName,
      customerEmail,
      apiKey: process.env.NEXT_PUBLIC_MONNIFY_API_KEY,
      contractCode: process.env.NEXT_PUBLIC_MONNIFY_CONTRACT_CODE,
      paymentDescription,
      paymentMethods: ["CARD", "ACCOUNT_TRANSFER"],
      metadata: {
        name: customerFullName,
      },
      onComplete: (response: any) => {
        if (response.paymentStatus === "PAID" && response.status === "SUCCESS")
          handleSuccessfulPayment(response.paymentReference);
      },
      onClose: () => {},
    });
  }, []);

  return (
    <>
      <Script
        id="monnify-sdk"
        src="https://sdk.monnify.com/plugin/monnify.js"
        strategy="afterInteractive"
      />

      <Button
        onClick={handlePayment}
        disabled={isLoading}
        size="lg"
        className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-semibold py-4 text-lg shadow-lg"
      >
        {children}
      </Button>
    </>
  );
}
