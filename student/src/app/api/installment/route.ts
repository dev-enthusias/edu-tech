import { getUserIdFromCookie } from "@/functions/User";
import { connect } from "@/lib/database";
import Installment from "@/models/Installment";
import Transaction from "@/models/Transaction";
import { NextRequest, NextResponse } from "next/server";
import { Fee as IFee } from "@/types/Fee";
import { Transaction as ITransaction } from "@/types/Transactions";

export async function GET(request: NextRequest) {
  try {
    await connect();
    const userId = getUserIdFromCookie(request);
    const debtList: { fee: IFee; transaction: ITransaction | null }[] = [];
    const mainFee = request.nextUrl.searchParams.get("mainFee");
    if (mainFee) {
      const installment = await Installment.findOne({ mainFee })
        .populate("mainFee")
        .populate("installments");

      const installmentTransactions = await Transaction.find({
        userId,
        fees: { $in: installment.installments.map((f: any) => f._id) },
        status: "Success",
      }).populate("fees");

      // At least 1 payment has been made in the installment Fees
      // find the payment that was made and add the remaining payment to debts list

      const paidInstallmentFeeIds = installmentTransactions
        .map((tnx) => tnx.fees) // fees is array, so we need to flatten
        .flat()
        .map((fee) => fee._id.toString());

      // Find unpaid installment fees
      const unpaidInstallmentFees = installment.installments.filter(
        (installmentFee: any) =>
          !paidInstallmentFeeIds.includes(installmentFee._id.toString()),
      );

      // Add unpaid installment fees to debt list
      debtList.push(
        ...unpaidInstallmentFees.map((fee: any) => ({
          fee,
          transaction: null,
        })),
      );

      return NextResponse.json({
        message: "Installment found",
        installment: debtList,
      });
    }

    const installments = await Installment.find()
      .populate("mainFee")
      .populate("installments");
    return NextResponse.json({ message: "Installments found", installments });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
