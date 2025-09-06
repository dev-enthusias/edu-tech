"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Fee } from "@/types/Fee";
import { Charge, InputCharge } from "@/types/Charge";
import { Period } from "@/types/Period";
import { Session } from "@/types/Session";
import { toast } from "sonner";
import { getAllFee } from "@/functions/Fee";
import { getAllSessions } from "@/functions/Session";
import { getAllPeriods } from "@/functions/Period";
import { addNewCharge, editCharge, getAllCharges } from "@/functions/Charge";
import { formatDate } from "@/lib/utils";
import { Department } from "@/types/Department";
import { getAllDepartments } from "@/functions/Department";
import { FixedFee, InputFixedFee } from "@/types/FixedFee";
import {
  getAllFixedFees,
  setFixedFee as SetFixedFee,
} from "@/functions/FixedFee";

export default function ChargesPage() {
  const [isSaving, setIsSaving] = useState(false);
  const [fixedFee, setFixedFee] = useState<FixedFee>();
  const [fees, setFees] = useState<Fee[]>([]);
  const [inputFixedFee, setInputFixedFee] = useState<InputFixedFee>({
    acceptanceFee: "",
    admissionFee: "",
    portalFee: "",
    ssceFee: "",
  });

  useEffect(() => {
    async function fetchData() {
      try {
        await Promise.all([
          getAllFee().then((fees) => setFees(fees)),
          getAllFixedFees().then((fixedFee) => setFixedFee(fixedFee)),
        ]);
      } catch (error) {
        toast.error((error as Error).message);
      }
    }
    fetchData();
  }, []);

  useEffect(() => {
    (() => {
      if (!fixedFee) return;
      setInputFixedFee({
        acceptanceFee: fixedFee.acceptanceFee._id,
        admissionFee: fixedFee.admissionFee._id,
        portalFee: fixedFee.portalFee._id,
        ssceFee: fixedFee.ssceFee._id,
      });
    })();
  }, [fixedFee]);

  async function handleSave() {
    if (
      !inputFixedFee.acceptanceFee ||
      !inputFixedFee.admissionFee ||
      !inputFixedFee.portalFee ||
      !inputFixedFee.ssceFee
    ) {
      toast.error("Please fill all fields");
      return;
    }
    try {
      setIsSaving(true);
      await SetFixedFee(inputFixedFee).then((message) =>
        toast.success(message),
      );
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="container mx-auto py-10">
      <Card className="bg-white">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Fixed Fees</CardTitle>
            <CardDescription className="pt-2">
              Manage all fixed fees
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <div className="gap-2">
            <Label htmlFor="admission">Admission Processing Fee</Label>
            <Select
              value={inputFixedFee.admissionFee}
              onValueChange={(value) =>
                setInputFixedFee({ ...inputFixedFee, admissionFee: value })
              }
            >
              <SelectTrigger id="admission" className="w-full">
                <SelectValue placeholder="Select Admission Processing Fee" />
              </SelectTrigger>
              <SelectContent>
                {fees
                  .filter((f) => !f.installment && !f.installmentable)
                  .map((fee, i) => (
                    <SelectItem key={i} value={fee._id}>
                      {fee.label} - ₦{fee.amount.toLocaleString()}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>
          <div className="gap-2">
            <Label htmlFor="ssceFee">SSCE Verification Fee</Label>
            <Select
              value={inputFixedFee.ssceFee}
              onValueChange={(value) =>
                setInputFixedFee({ ...inputFixedFee, ssceFee: value })
              }
            >
              <SelectTrigger id="ssceFee" className="w-full">
                <SelectValue placeholder="Select SSCE Verification Fee" />
              </SelectTrigger>
              <SelectContent>
                {fees
                  .filter((f) => !f.installment && !f.installmentable)
                  .map((fee, i) => (
                    <SelectItem key={i} value={fee._id}>
                      {fee.label} - ₦{fee.amount.toLocaleString()}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>

          <div className="gap-2">
            <Label htmlFor="acceptanceFee">Admission Acceptance Fee</Label>
            <Select
              value={inputFixedFee.acceptanceFee}
              onValueChange={(value) =>
                setInputFixedFee({ ...inputFixedFee, acceptanceFee: value })
              }
            >
              <SelectTrigger id="acceptanceFee" className="w-full">
                <SelectValue placeholder="Select Admission Acceptance Fee" />
              </SelectTrigger>
              <SelectContent>
                {fees
                  .filter((f) => !f.installment && !f.installmentable)
                  .map((fee, i) => (
                    <SelectItem key={i} value={fee._id}>
                      {fee.label} - ₦{fee.amount.toLocaleString()}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>
          <div className="gap-2">
            <Label htmlFor="portalFee">Portal Gateway Fee</Label>
            <Select
              value={inputFixedFee.portalFee}
              onValueChange={(value) =>
                setInputFixedFee({ ...inputFixedFee, portalFee: value })
              }
            >
              <SelectTrigger id="portalFee" className="w-full">
                <SelectValue placeholder="Select Portal Gateway Fee" />
              </SelectTrigger>
              <SelectContent>
                {fees
                  .filter((f) => !f.installment && !f.installmentable)
                  .map((fee, i) => (
                    <SelectItem key={i} value={fee._id}>
                      {fee.label} - ₦{fee.amount.toLocaleString()}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>

          <Button
            onClick={handleSave}
            disabled={
              isSaving ||
              !inputFixedFee.acceptanceFee ||
              !inputFixedFee.admissionFee ||
              !inputFixedFee.portalFee ||
              !inputFixedFee.ssceFee
            }
          >
            {isSaving ? "Setting..." : "Set Fixed Fees"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
