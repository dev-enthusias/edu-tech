"use client";
import crypto from "crypto";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CheckCircle, Copy, ArrowRight, XCircle, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";

import { toast } from "sonner";
import { MockVerifyTransaction, VerifyTransaction } from "@/functions/Paystack";
import { publishDraftApplicationsOrConfirmAcceptancePayment } from "@/functions/Application";

export default function RedirectPage() {
  const router = useRouter();
  const params = useParams();
  const { transactionId, amount, applicationId } = params;
  const [countdown, setCountdown] = useState(5);
  const [copied, setCopied] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState<
    "Success" | "Pending" | "Failed" | "Abandoned" | "Ongoing"
  >("Pending");

  useEffect(() => {
    if (!transactionId || !amount || !applicationId) return;
    // VerifyTransaction(amount as any, transactionId as string)
    MockVerifyTransaction(amount as any, transactionId as string)
      .then(async ({ message, paystackData }) => {
        try {
          // Verify transaction integrity
          if (paystackData.data.reference !== transactionId) {
            throw new Error(
              "Cannot verify transaction - reference or amount mismatch",
            );
          }

          // Handle different transaction statuses
          switch (paystackData.data.status) {
            case "success":
              await publishDraftApplicationsOrConfirmAcceptancePayment(
                amount as any,
                transactionId as string,
                applicationId as string,
              );
              setVerificationStatus("Success");
              toast.success(message || "Payment verified successfully!");
              break;

            case "failed":
              setVerificationStatus("Failed");
              toast.error("Payment failed. Please try again.");
              // Redirect to failure page or retry payment
              // setTimeout(() => router.push("/payment/failed"), 3000);
              break;

            case "pending":
            case "processing":
              setVerificationStatus("Pending");
              toast.info("Payment is being processed. Please wait...");
              // You might want to implement polling here to check status again
              // setTimeout(() => {
              //   window.location.reload(); // Refresh to check status again
              // }, 10000);
              break;

            case "ongoing":
              setVerificationStatus("Ongoing");
              toast.info(
                "Please complete your payment action (card, transfer, etc.)",
              );
              // Keep checking status
              // setTimeout(() => {
              //   window.location.reload();
              // }, 15000);
              break;

            case "abandoned":
              setVerificationStatus("Abandoned");
              toast.warning("Payment was abandoned. Redirecting...");
              // setTimeout(() => router.push("/payment/abandoned"), 3000);
              break;

            case "reversed":
              setVerificationStatus("Failed");
              toast.error("Payment was reversed/refunded.");
              // setTimeout(() => router.push("/payment/reversed"), 3000);
              break;

            case "queued":
              setVerificationStatus("Pending");
              toast.info("Payment is queued for processing.");
              break;

            default:
              setVerificationStatus("Failed");
              toast.error("Unknown payment status. Please contact support.");
              // setTimeout(() => router.push("/support"), 3000);
              break;
          }
        } catch (error) {
          // console.error("Transaction verification error:", error);
          setVerificationStatus("Failed");
          toast.error("Failed to verify transaction. Please contact support.");
          // setTimeout(() => router.push("/support"), 3000);
        }
      })
      .catch((error) => {
        // console.error("Verification request failed:", error);
        setVerificationStatus("Failed");
        toast.error("Unable to verify payment. Please check your connection.");
      });
  }, [transactionId, amount, router, applicationId]);

  useEffect(() => {
    // Only start countdown for successful payments
    if (verificationStatus !== "Success") return;

    if (countdown <= 0) {
      router.push("/me/");
      return;
    }
    const timeoutId = setTimeout(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);
    return () => clearTimeout(timeoutId);
  }, [router, countdown, verificationStatus]);

  const copyTransactionId = async () => {
    await navigator.clipboard.writeText(transactionId as string);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Get appropriate icon and styling based on status
  const getStatusDisplay = () => {
    switch (verificationStatus) {
      case "Success":
        return {
          icon: <CheckCircle className="h-10 w-10 text-green-600" />,
          bgColor: "bg-green-100",
          title: "Payment Successful!",
          subtitle: "Your payment has been processed successfully.",
          amountColor: "text-green-600",
        };
      case "Failed":
        return {
          icon: <XCircle className="h-10 w-10 text-red-600" />,
          bgColor: "bg-red-100",
          title: "Payment Failed",
          subtitle: "Your payment could not be processed.",
          amountColor: "text-red-600",
        };
      case "Pending":
      case "Ongoing":
        return {
          icon: <Clock className="h-10 w-10 text-yellow-600" />,
          bgColor: "bg-yellow-100",
          title: "Payment Processing",
          subtitle: "Please wait while we process your payment.",
          amountColor: "text-yellow-600",
        };
      case "Abandoned":
        return {
          icon: <XCircle className="h-10 w-10 text-orange-600" />,
          bgColor: "bg-orange-100",
          title: "Payment Abandoned",
          subtitle: "The payment process was not completed.",
          amountColor: "text-orange-600",
        };
      default:
        return {
          icon: <Clock className="h-10 w-10 text-gray-600" />,
          bgColor: "bg-gray-100",
          title: "Verifying Payment",
          subtitle: "Please wait while we verify your payment.",
          amountColor: "text-gray-600",
        };
    }
  };

  const statusDisplay = getStatusDisplay();

  return (
    <div className="flex items-center justify-center p-4">
      <Card className="w-full max-w-md mx-auto shadow-lg bg-white">
        <CardContent className="p-8 text-center">
          <div
            className={`mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full ${statusDisplay.bgColor}`}
          >
            {statusDisplay.icon}
          </div>

          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            {statusDisplay.title}
          </h1>
          <p className="text-gray-600 mb-6">{statusDisplay.subtitle}</p>

          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <p className="text-sm text-gray-500 mb-1">Amount</p>
            <p className={`text-3xl font-bold ${statusDisplay.amountColor}`}>
              ₦{Number(amount).toLocaleString()}
            </p>
          </div>

          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <p className="text-sm text-gray-500 mb-2">Transaction ID</p>
            <div className="flex items-center justify-between bg-white rounded border p-2">
              <span className="text-sm font-mono text-gray-800">
                {transactionId}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={copyTransactionId}
                className="h-8 w-8 p-0"
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>
            {copied && (
              <p className="text-xs text-green-600 mt-1">
                Transaction ID copied!
              </p>
            )}
          </div>

          {verificationStatus === "Success" && (
            <>
              <div className="mb-6">
                <p className="text-sm text-gray-500 mb-2">
                  Redirecting to dashboard in {countdown} seconds...
                </p>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-green-600 h-2 rounded-full transition-all duration-1000"
                    style={{
                      width: `${((5 - countdown) / 5) * 100}%`,
                    }}
                  ></div>
                </div>
              </div>

              <Button className="w-full" asChild>
                <Link href="/me/">
                  Continue to Dashboard
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </>
          )}

          {verificationStatus === "Failed" && (
            <Button className="w-full" asChild>
              <Link href={`/me/payments/${transactionId}/${amount}`}>
                Try Again
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          )}

          {(verificationStatus === "Pending" ||
            verificationStatus === "Ongoing") && (
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-sm text-gray-500">
                {verificationStatus === "Ongoing"
                  ? "Complete your payment action to continue..."
                  : "Processing your payment..."}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
