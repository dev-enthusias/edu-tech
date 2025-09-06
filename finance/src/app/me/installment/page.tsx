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
import { InputInstallment, Installment } from "@/types/Installment";
import {
  addInstallment,
  editInstallment,
  getAllInstallmentFees,
  getAllInstallmentMainFees,
  getAllInstallments,
} from "@/functions/Installment";

export default function ChargesPage() {
  const [fees, setFees] = useState<Fee[]>([]);
  const [mainFees, setMainFees] = useState<Fee[]>([]);
  const [installments, setInstallments] = useState<Installment[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentInstallmentId, setCurrentInstallmentId] = useState("");
  const [newInstallment, setNewInstallment] = useState<InputInstallment>({
    installments: [],
    mainFee: "",
  });

  useEffect(() => {
    async function fetchData() {
      try {
        await Promise.all([
          await getAllInstallmentFees().then((fees) => setFees(fees)),
          await getAllInstallmentMainFees().then((fees) => setMainFees(fees)),
          await getAllInstallments().then((installments) =>
            setInstallments(installments),
          ),
        ]);
      } catch (error) {
        toast.error((error as Error).message);
      }
    }
    fetchData();
  }, []);

  function calculateTotalAmount(_fees: string[]) {
    let total = 0;
    _fees.forEach((feeId) => {
      const fee = fees.find((f) => f._id === feeId)?.amount || 0;
      total += fee;
    });
    return total;
  }

  const handleFeeToggle = (feeId: string) => {
    setNewInstallment((prev) => ({
      ...prev,
      installments: prev.installments.includes(feeId)
        ? prev.installments.filter((id) => id !== feeId)
        : [...prev.installments, feeId],
    }));
  };

  async function handleSubmit() {
    try {
      if (isEditing && currentInstallmentId) {
        await editInstallment(currentInstallmentId, newInstallment).then(
          (message) => toast.success(message),
        );
      } else {
        await addInstallment(newInstallment).then((message) =>
          toast.success(message),
        );
      }
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      await getAllInstallments().then((installments) =>
        setInstallments(installments),
      );
    }
    resetForm();
    setIsDialogOpen(false);
  }
  const resetForm = () => {
    setNewInstallment({
      installments: [],
      mainFee: "",
    });
    setIsEditing(false);
    setCurrentInstallmentId("");
  };

  const handleEditInstallment = (installment: Installment) => {
    setIsEditing(true);
    setCurrentInstallmentId(installment._id);
    setNewInstallment({
      installments: installment.installments.map((i) => i._id),
      mainFee: installment.mainFee._id,
    });
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    resetForm();
    setIsDialogOpen(false);
  };

  return (
    <div className="container mx-auto py-10">
      <Card className="bg-white">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>All Installments</CardTitle>
            <CardDescription className="pt-2">
              Manage all installments payment
            </CardDescription>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button
                onClick={() => {
                  resetForm();
                  setIsDialogOpen(true);
                }}
              >
                <Plus className="h-4 w-4" />
                Add Installments
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {isEditing ? "Edit Installments" : "Add Installment"}
                </DialogTitle>
                <DialogDescription>
                  {isEditing
                    ? "Update the installments details and select the fees to include."
                    : "Create a new installments by selecting fees and providing details."}
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="mainFee">Main Fee</Label>
                  <Select
                    value={newInstallment.mainFee}
                    onValueChange={(v) =>
                      setNewInstallment({
                        ...newInstallment,
                        mainFee: v,
                      })
                    }
                  >
                    <SelectTrigger className="col-span-3 w-full">
                      <SelectValue placeholder="Select fee" />
                    </SelectTrigger>
                    <SelectContent>
                      {mainFees
                        .filter((fee) => fee.installmentable)
                        .map((fee) => (
                          <SelectItem key={fee._id} value={fee._id}>
                            {fee.label} - ₦{fee.amount.toLocaleString()}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-2">
                  <Label>Select Fees</Label>
                  <div className="border rounded-md p-4 space-y-4">
                    {fees
                      .filter((fee) => fee.installment)
                      .map((fee, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between"
                        >
                          <div>
                            <p className="font-medium">{fee.label}</p>
                            <p className="text-sm text-muted-foreground">
                              ₦{fee.amount.toLocaleString()}
                            </p>
                          </div>
                          <Switch
                            checked={newInstallment.installments.includes(
                              fee._id,
                            )}
                            onCheckedChange={() => handleFeeToggle(fee._id)}
                            className="bg-gradient-to-l from-gray-300"
                          />
                        </div>
                      ))}
                  </div>
                </div>

                {newInstallment.installments.length > 0 && (
                  <div className="mt-2 p-4 bg-muted rounded-md">
                    <p className="font-medium">
                      Total Amount: ₦
                      {calculateTotalAmount(
                        newInstallment.installments,
                      ).toLocaleString()}
                    </p>
                  </div>
                )}
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={handleCloseDialog}>
                  Cancel
                </Button>
                <Button
                  onClick={handleSubmit}
                  disabled={
                    !newInstallment.mainFee ||
                    newInstallment.installments.length === 0
                  }
                >
                  {isEditing ? "Update Installments" : "Add Installment"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Main Fee</TableHead>
                <TableHead>Installments</TableHead>
                <TableHead>Total Amount</TableHead>
                <TableHead>Date Created</TableHead>
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {installments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-6">
                    No installments found. Create your first installment.
                  </TableCell>
                </TableRow>
              ) : (
                installments.map((installment, i) => (
                  <TableRow key={i}>
                    <TableCell>{i + 1}</TableCell>
                    <TableCell className="font-medium">
                      {installment.mainFee.label} - ₦
                      {installment.mainFee.amount.toLocaleString()}
                    </TableCell>
                    <TableCell>
                      {installment.installments.map((i, j) => (
                        <p key={j}>
                          {i.label} - ₦{i.amount.toLocaleString()}
                        </p>
                      ))}
                    </TableCell>
                    <TableCell>
                      ₦
                      {installment.installments
                        .reduce((total, inst) => total + inst.amount, 0)
                        .toLocaleString()}
                    </TableCell>
                    <TableCell>{formatDate(installment.createdAt)}</TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditInstallment(installment)}
                      >
                        Edit
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
