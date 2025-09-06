import { getUserIdFromCookie } from "@/functions/User";
import { connect } from "@/lib/database";
import Charge from "@/models/Charge";
import Transaction from "@/models/Transaction";
import { Charge as ICharge } from "@/types/Charge";
import { NextRequest, NextResponse } from "next/server";
import Student from "@/models/Student";
import Department from "@/models/Department";
import Installment from "@/models/Installment";
import Fee from "@/models/Fee";
import { group } from "node:console";
import { Fee as IFee } from "@/types/Fee";
import { Transaction as ITransaction } from "@/types/Transactions";
import Session from "@/models/Session";
import FixedFee from "@/models/FixedFee";

export async function GET(request: NextRequest) {
  try {
    await connect();

    const userId = getUserIdFromCookie(request);
    const student = await Student.findOne({ userId });
    if (!student) throw new Error("Cannot find student");

    const session = await Session.findOne({ isActive: true });
    if (!session) throw new Error("Cannot find Session");

    const debtList: { fee: IFee; transaction: ITransaction | null }[] = [];

    const fees = await Fee.find({
      session: session._id,
      department: student.department,
      // installmentable: true,
    }).populate("session");
    // console.log("fees", fees);

    const fixedFee = await FixedFee.findOne()
      .populate("admissionFee")
      .populate("ssceFee")
      .populate("acceptanceFee")
      .populate("portalFee");

    const currentPayableFees = [...fees, fixedFee.portalFee];

    for (const fee of currentPayableFees) {
      const transaction = await Transaction.findOne({
        userId,
        fees: fee,
        status: "Success",
      });
      if (!transaction) {
        // About to do this
        // debtList.push({ fee, transaction: null });

        if (fee.installmentable) {
          const installment = await Installment.findOne({
            mainFee: fee._id,
          }).populate("installments");
          if (!installment) debtList.push({ fee, transaction: null });

          const installmentTransactions = await Transaction.find({
            userId,
            fees: { $in: installment.installments.map((f: any) => f._id) },
            status: "Success",
          }).populate("fees");
          if (installmentTransactions.length <= 0) {
            // No payment has been made to both Main Fee and Installment fees
            // Add main fee to debts list
            debtList.push({ fee, transaction: null });
            // Add installment fees to debts list
            debtList.concat(
              installment.installments.map((fee: any) => ({
                fee,
                transaction: null,
              })),
            );
          } else {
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

            // Add paid installment fees to debt list
            debtList.push(
              ...paidInstallmentFeeIds.map((feeId: string) => ({
                fee: installment.installments.find(
                  (fee: any) => fee._id.toString() === feeId,
                ),
                transaction: installmentTransactions.find((tnx: any) =>
                  tnx.fees.some((fee: any) => fee._id.toString() === feeId),
                ),
              })),
            );
          }
        } else {
          debtList.push({ fee, transaction: null });
        }
      }
    }

    return NextResponse.json({
      message: "School Fees charges with payment status",
      debtList,
    });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
