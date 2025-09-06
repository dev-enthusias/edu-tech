"use client";
import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  AlertCircle,
  ArrowRight,
  CreditCard,
  GraduationCap,
  Lock,
  MoreHorizontal,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Charge } from "@/types/Charge";
import { toast } from "sonner";
import { payCharge, payFee } from "@/functions/Charge";
import { useRouter } from "next/navigation";
import Head from "next/head";
import { Debt } from "@/types/Debt";
import { checkForDebt } from "@/functions/Fee";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Fee } from "@/types/Fee";
import { getOneInstallmentFee } from "@/functions/Installment";
import { useUserStore } from "@/lib/userStore";
import { v4 } from "uuid";
import { InitiateTransaction } from "@/functions/Paystack";

export default function SchoolFeesBlock({
  debts,
  setDebts,
}: {
  debts: Debt[];
  setDebts: (debt: Debt[]) => void;
}) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const { user, loadUserFromCookie } = useUserStore();
  const [paymentMethod, setPaymentMethod] = useState<"full" | "installment">(
    "full",
  );
  const [installmentFees, setInstallmentFees] = useState<Fee[]>([]);
  const [installmentDebts, setInstallmentDebts] = useState<Debt[]>([]);
  const [unpaidInstallmentDebts, setUnpaidInstallmentDebts] = useState<Debt[]>(
    [],
  );
  const [paidInstallmentDebts, setPaidInstallmentDebts] = useState<Debt[]>([]);

  useEffect(() => {
    if (!user) loadUserFromCookie();
  }, [user, loadUserFromCookie]);

  useEffect(() => {
    setInstallmentDebts(debts);
    setPaidInstallmentDebts(debts.filter((debt) => debt.transaction));
    setUnpaidInstallmentDebts(debts.filter((debt) => !debt.transaction));
  }, [debts]);

  const totalAmount =
    paymentMethod === "full"
      ? unpaidInstallmentDebts.reduce(
          (total, debt) => total + debt.fee.amount,
          0,
        )
      : installmentFees.reduce((total, fee) => total + fee.amount, 0);
  const portalBlock = unpaidInstallmentDebts.find(
    (debt) => debt.fee.label === "Portal Gateway",
  );

  const formatCurrency = (amount: number | undefined) => {
    if (!amount) return;
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
    }).format(amount);
  };

  const fetchInstallmentFees = async (mainFee: string) => {
    if (paymentMethod === "full") {
      try {
        setIsLoading(true);
        await getOneInstallmentFee(mainFee).then((i) => {
          setPaymentMethod("installment");
          setInstallmentDebts(i);
          // setInstallmentFees(i.installments);
        });
      } catch (error) {
        toast.error((error as Error).message);
      } finally {
        setIsLoading(false);
      }
    }
  };

  async function handlePayment(feeId: string, amount?: number) {
    if (!feeId && !window) return;
    try {
      setIsLoading(true);
      const tnxId = v4();

      // Record Fee - Need Better naming and refactoring
      const { amount: amt } = await payFee(feeId, tnxId);
      if (amt) {
        // const paystackPopup = await InitiateTransaction(amt, tnxId);
        // window.location.href = paystackPopup.data.authorization_url;
        window.location.href = `${process.env.NEXT_PUBLIC_BASE_URL}/dashboard/payments/${tnxId}/${amt}`;
      }

      // checkForDebt().then((debts) => setDebts(debts));
    } catch (error) {
      toast.error((error as Error).message);
      setIsLoading(false);
    }
  }

  return (
    <>
      <Head>
        <title>School Fees Block</title>
      </Head>
      <div className="w-full max-w-4xl mx-auto p-4">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-red-100 p-3 rounded-full">
              <Lock className="h-8 w-8 text-red-600" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Portal Access Restricted
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Your student portal access is currently restricted due to
            outstanding fees. Please complete your payment to regain full access
            to your academic resources.
          </p>
        </div>

        <Alert className="mb-6 border-red-200 bg-red-50">
          <AlertCircle className="h-4 w-4" color="#9f0712" />
          <AlertDescription className="text-red-800">
            <strong>Payment Required:</strong> You must pay all outstanding
            charges before accessing your portal.
          </AlertDescription>
        </Alert>

        {portalBlock ? (
          <Card className="shadow-lg border-0 bg-white pt-0">
            <CardHeader className="bg-gradient-to-r from-blue-900 to-blue-800 text-white rounded-t-lg p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <GraduationCap className="h-6 w-6" />
                  <div>
                    <CardTitle className="text-lg">
                      {portalBlock.fee.label}
                    </CardTitle>
                    <CardDescription className="text-slate-200">
                      {portalBlock.fee.session.name}
                    </CardDescription>
                  </div>
                </div>

                <Badge variant="destructive" className="bg-red-600">
                  Outstanding
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="px-6">
              <div className="space-y-4">
                <div className="flex justify-between items-center py-2 mb-6 bg-slate-50 px-4 rounded-lg">
                  <span className="font-semibold text-gray-900">Total:</span>
                  <span className="font-bold text-xl text-slate-900">
                    {formatCurrency(portalBlock.fee.amount)}
                  </span>
                </div>

                <div className="space-y-4">
                  <Button
                    size="lg"
                    disabled={isLoading}
                    onClick={() =>
                      handlePayment(portalBlock.fee._id, portalBlock.fee.amount)
                    }
                    className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-semibold py-4 text-lg shadow-lg"
                  >
                    <CreditCard className="mr-2 h-5 w-5" />
                    {isLoading
                      ? "Processing Payment..."
                      : `Pay ${formatCurrency(portalBlock.fee.amount)} Now`}
                  </Button>

                  {/* <p className="text-sm text-gray-500">
                    Secure payment powered by Monnify
                  </p> */}
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          <>
            <Card className="shadow-xl border-0 bg-white mb-6">
              <CardContent className="p-8">
                <div className="text-center space-y-6">
                  <div className="bg-gradient-to-r from-red-50 to-orange-50 p-6 rounded-xl border border-red-100">
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">
                      Total Amount Due
                    </h3>
                    <p className="text-4xl font-bold text-red-600 mb-2">
                      {formatCurrency(totalAmount)}
                    </p>
                    <p className="text-gray-600">
                      Payment of all charges is required to access your student
                      portal
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-6 mb-8">
              {paymentMethod === "full"
                ? debts.map((debt, i) => (
                    <Card key={i} className="shadow-lg border-0 bg-white pt-0">
                      <CardHeader className="bg-gradient-to-r from-blue-900 to-blue-800 text-white rounded-t-lg p-5">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <GraduationCap className="h-6 w-6" />
                            <div>
                              <CardTitle className="text-lg">
                                {debt.fee.label}
                              </CardTitle>
                              <CardDescription className="text-slate-200">
                                {debt.fee.session.name}
                              </CardDescription>
                            </div>
                          </div>

                          <Badge variant="destructive" className="bg-red-600">
                            Outstanding
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="px-6">
                        <div className="space-y-4">
                          <div className="flex justify-between items-center py-2 mb-6 bg-slate-50 px-4 rounded-lg">
                            <span className="font-semibold text-gray-900">
                              Total:
                            </span>
                            <span className="font-bold text-xl text-slate-900">
                              {formatCurrency(debt.fee.amount)}
                            </span>
                          </div>

                          <div className="space-y-4">
                            <div className="flex justify-between items-center">
                              <Button
                                onClick={() => handlePayment(debt.fee._id)}
                                disabled={isLoading || !!debt.transaction}
                                size="lg"
                                className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-semibold py-4 text-lg shadow-lg"
                              >
                                <CreditCard className="mr-2 h-5 w-5" />
                                {isLoading
                                  ? "Processing Payment..."
                                  : !!debt.transaction
                                    ? `Paid ${formatCurrency(debt.fee.amount)}`
                                    : `Pay ${formatCurrency(
                                        debt.fee.amount,
                                      )} Now`}
                              </Button>
                              {debt.fee.installmentable && (
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button variant="outline">
                                      <MoreHorizontal />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent>
                                    <DropdownMenuLabel>
                                      Installment Payment Options
                                    </DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                      onClick={() =>
                                        fetchInstallmentFees(debt.fee._id)
                                      }
                                    >
                                      Continue
                                      <DropdownMenuShortcut>
                                        <ArrowRight />
                                      </DropdownMenuShortcut>
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              )}
                            </div>

                            <p className="text-sm text-gray-500">
                              Secure payment powered by Paystack
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                : installmentDebts.map((debt, i) => (
                    <PaySchoolFeesCard
                      key={i}
                      i={i}
                      debt={debt}
                      setPaymentMethod={setPaymentMethod}
                    />
                  ))}
            </div>
          </>
        )}

        <div className="text-center mt-8 text-gray-500 text-sm">
          <div className="pt-4 border-t border-gray-200">
            <p className="text-sm text-gray-600">
              <strong>Need help?</strong> Contact the Bursary Office at{" "}
              <a
                href={`mailto:${process.env.NEXT_PUBLIC_SCHOOL_EMAIL}`}
                target="_blank"
                className="text-blue-600 hover:underline"
              >
                {process.env.NEXT_PUBLIC_SCHOOL_EMAIL}
              </a>{" "}
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

const PaySchoolFeesCard = ({
  i,
  debt,
  setPaymentMethod,
}: {
  i: number;
  debt: any;
  setPaymentMethod: any;
}) => {
  const [isLoading, setIsLoading] = useState(false);

  const formatCurrency = (amount: number | undefined) => {
    if (!amount) return;
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
    }).format(amount);
  };

  async function handlePayment(feeId: string, amount?: number) {
    if (!feeId && !window) return;
    try {
      setIsLoading(true);
      const tnxId = v4();

      // Record Fee - Need Better naming and refactoring
      const { amount: amt } = await payFee(feeId, tnxId);
      if (amt) {
        // const paystackPopup = await InitiateTransaction(
        //   amt,
        //   tnxId,
        //   0,
        //   process.env.NEXT_PUBLIC_RSU_SCHOOL_FEES_SUBACCOUNT,
        // );
        // window.location.href = paystackPopup.data.authorization_url;
        window.location.href = `${process.env.NEXT_PUBLIC_BASE_URL}/dashboard/payments/${tnxId}/${amt}`;
      }

      // checkForDebt().then((debts) => setDebts(debts));
    } catch (error) {
      toast.error((error as Error).message);
      setIsLoading(false);
    }
  }

  return (
    <Card key={i} className="shadow-lg border-0 bg-white pt-0">
      <CardHeader className="bg-gradient-to-r from-blue-900 to-blue-800 text-white rounded-t-lg p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <GraduationCap className="h-6 w-6" />
            <div>
              <CardTitle className="text-lg">{debt.fee.label}</CardTitle>
              <CardDescription className="text-slate-200">
                {debt.fee.session.name}
              </CardDescription>
            </div>
          </div>

          <Badge variant="destructive" className="bg-red-600">
            Outstanding
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="px-6">
        <div className="space-y-4">
          <div className="flex justify-between items-center py-2 mb-6 bg-slate-50 px-4 rounded-lg">
            <span className="font-semibold text-gray-900">Total:</span>
            <span className="font-bold text-xl text-slate-900">
              {formatCurrency(debt.fee.amount)}
            </span>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <Button
                onClick={() => handlePayment(debt.fee._id)}
                disabled={isLoading || !!debt.transaction}
                size="lg"
                className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-semibold py-4 text-lg shadow-lg"
              >
                <CreditCard className="mr-2 h-5 w-5" />
                {isLoading
                  ? "Processing Payment..."
                  : !!debt.transaction
                    ? `Paid ${formatCurrency(debt.fee.amount)}`
                    : `Pay ${formatCurrency(debt.fee.amount)} Now`}
              </Button>
              {debt.fee.installmentable && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline">
                      <MoreHorizontal />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuLabel>Full Payment Option</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => setPaymentMethod("full")}>
                      Continue
                      <DropdownMenuShortcut>
                        <ArrowRight />
                      </DropdownMenuShortcut>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>

            <p className="text-sm text-gray-500">
              Secure payment powered by Paystack
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
