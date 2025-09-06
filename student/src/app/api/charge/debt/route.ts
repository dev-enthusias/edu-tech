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

export async function GET(request: NextRequest) {
  try {
    // connect to DB
    await connect();

    // get current student
    const currentUserId = getUserIdFromCookie(request);
    const student = await Student.findOne({ userId: currentUserId });
    if (!student) throw new Error("Cannot find student");

    const charges = await Charge.find({ label: /School Fees/i })
      .populate("fees")
      .populate("session")
      .populate("period");

    const allCurrentStudentCharges = charges.filter(
      (f) =>
        f.fees && f.department.toString() === student.department.toString(),
    );

    const transactionOnCharge = await Promise.all(
      allCurrentStudentCharges.map(async (c) => {
        const transaction = await Transaction.findOne({
          userId: currentUserId,
          charge: c._id,
          status: "Success",
        });
        return { charge: c.toObject(), transaction: transaction?.toObject() };
      }),
    );
    const unpaidCharges = transactionOnCharge.filter((t) => !t.transaction);

    const debtArray: {
      charge: string;
      fee: any[];
    }[] = [];

    for (const unpaidCharge of unpaidCharges) {
      const chargeId = unpaidCharge.charge._id.toString();

      for (const unpaidFee of unpaidCharge.charge.fees) {
        if (unpaidFee.installment) {
          const plan = await Installment.findOne({ mainFee: unpaidFee._id });
          if (!plan) continue;

          for (const feeId of plan.installments) {
            const txn = await Transaction.findOne({
              userId: currentUserId,
              fees: feeId,
              status: "Success",
            });
            if (txn) continue;

            const feeDoc = await Fee.findById(feeId);
            if (!feeDoc) continue;
            debtArray.push({ charge: chargeId, fee: feeDoc });
          }
        } else {
          const txn = await Transaction.findOne({
            userId: currentUserId,
            fees: unpaidFee._id,
            status: "Success",
          });
          if (!txn) {
            debtArray.push({ charge: chargeId, fee: unpaidFee });
          }
        }
      }
    }

    const grouped: Record<
      string,
      { charge: any; fees: any[]; installmentPayment: boolean }
    > = {};

    for (const { charge: chargeId, fee } of debtArray) {
      if (!grouped[chargeId]) {
        const fullCharge = unpaidCharges.find(
          (u) => u.charge._id.toString() === chargeId,
        )!.charge;
        grouped[chargeId] = {
          charge: fullCharge,
          fees: [],
          installmentPayment: false,
        };
      }
      grouped[chargeId].fees.push(fee);
    }

    for (const group of Object.values(grouped)) {
      group.installmentPayment = group.fees.some((f) => {
        return Boolean(
          Transaction.exists({
            userId: currentUserId,
            fees: f._id,
            status: "Success",
          }),
        );
      });
    }

    return NextResponse.json({
      message: "School Fees charges with payment status",
      debts: Object.values(grouped),
    });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
