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

export default function ChargesPage() {
  const [fees, setFees] = useState<Fee[]>([]);
  const [charges, setCharges] = useState<Charge[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [periods, setPeriods] = useState<Period[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [currentChargeId, setCurrentChargeId] = useState("");
  const [newCharge, setNewCharge] = useState<InputCharge>({
    fees: [],
    label: "",
    department: "",
    period: "",
    session: "",
  });

  useEffect(() => {
    async function fetchData() {
      try {
        await Promise.all([
          getAllFee().then((fees) => setFees(fees)),
          getAllCharges().then((charges) => setCharges(charges)),
          getAllSessions().then((sessions) => setSessions(sessions)),
          getAllPeriods().then((periods) => setPeriods(periods)),
          getAllDepartments().then((departments) =>
            setDepartments(departments),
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
    setNewCharge((prev) => {
      if (prev.fees.includes(feeId)) {
        return { ...prev, fees: prev.fees.filter((id) => id !== feeId) };
      } else {
        return { ...prev, fees: [...prev.fees, feeId] };
      }
    });
  };

  async function handleSubmit() {
    try {
      if (isEditing && currentChargeId) {
        await editCharge(currentChargeId, newCharge).then((message) =>
          toast.success(message),
        );
        resetForm();
        setIsDialogOpen(false);
      } else {
        await addNewCharge(newCharge).then((message) => toast.success(message));
      }
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      await getAllCharges().then((charges) => setCharges(charges));
    }
  }
  const resetForm = () => {
    setNewCharge({
      label: "",
      fees: [],
      session: "",
      department: "",
      period: "",
    });
    setIsEditing(false);
    setCurrentChargeId("");
  };

  const handleEditCharge = (charge: Charge) => {
    setIsEditing(true);
    setCurrentChargeId(charge._id);
    setNewCharge({
      label: charge.label,
      fees: charge.fees,
      period: charge.period._id,
      session: charge.session._id,
      department: charge.department?._id || "",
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
            <CardTitle>All Charges</CardTitle>
            <CardDescription className="pt-2">
              A Charge labeled '
              <span className="font-bold">Registeration Fees</span>' will only
              be charged during students application.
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
                Add Charge
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {isEditing ? "Edit Charge" : "Create New Charge"}
                </DialogTitle>
                <DialogDescription>
                  {isEditing
                    ? "Update the charge details and select the fees to include."
                    : "Create a new charge by selecting fees and providing details."}
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="charge-label">Charge Label</Label>
                  <span className="text-sm">
                    {newCharge.label === "Registeration Fees" && (
                      <>
                        This charge is labeled '
                        <span className="font-bold">Registeration Fees</span>'
                        and will only be charged during student application.
                        <br />
                        Registeration Fees must contain the following fees.
                      </>
                    )}
                  </span>

                  <ul className="list-disc ml-5">
                    <li>
                      <span className="font-bold">Admission Processing</span>
                    </li>
                    <li>
                      <span className="font-bold">SSCE Verification</span>
                    </li>
                  </ul>
                  <Input
                    id="charge-label"
                    value={newCharge.label}
                    onChange={(e) =>
                      setNewCharge({ ...newCharge, label: e.target.value })
                    }
                    placeholder="Enter charge label"
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="department">Department</Label>
                  <Select
                    value={newCharge.department}
                    onValueChange={(value) =>
                      setNewCharge({ ...newCharge, department: value })
                    }
                  >
                    <SelectTrigger id="department" className="w-full">
                      <SelectValue placeholder="Select department" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value=" ">All Department</SelectItem>
                      {departments.map((department, i) => (
                        <SelectItem key={i} value={department._id}>
                          {department.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label>Select Fees</Label>
                  <div className="border rounded-md p-4 space-y-4">
                    {(newCharge.department?.trim()
                      ? fees.filter(
                          (f) =>
                            f.department?._id === newCharge.department ||
                            !f.department,
                        )
                      : fees
                    ).map((fee, i) => (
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
                          checked={newCharge.fees.includes(fee._id)}
                          onCheckedChange={() => handleFeeToggle(fee._id)}
                          className="bg-gradient-to-l from-gray-300"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="academic-year">Academic Session</Label>
                    <Select
                      value={newCharge.session}
                      onValueChange={(value) =>
                        setNewCharge({ ...newCharge, session: value })
                      }
                    >
                      <SelectTrigger id="academic-year" className="w-full">
                        <SelectValue placeholder="Select session" />
                      </SelectTrigger>
                      <SelectContent>
                        {sessions.map((session, i) => (
                          <SelectItem key={i} value={session._id}>
                            {session.name} {session.isActive && "(Active)"}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="academic-semester">Academic Semester</Label>
                    <Select
                      value={newCharge.period}
                      onValueChange={(value) =>
                        setNewCharge({ ...newCharge, period: value })
                      }
                    >
                      <SelectTrigger id="academic-semester" className="w-full">
                        <SelectValue placeholder="Select semester" />
                      </SelectTrigger>
                      <SelectContent>
                        {periods.map((semester, i) => (
                          <SelectItem key={i} value={semester._id}>
                            {semester.name} {semester.isActive && "(Active)"}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {newCharge.fees.length > 0 && (
                  <div className="mt-2 p-4 bg-muted rounded-md">
                    <p className="font-medium">
                      Total Amount: ₦
                      {calculateTotalAmount(newCharge.fees).toLocaleString()}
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
                    !newCharge.label ||
                    newCharge.fees.length === 0 ||
                    !newCharge.period ||
                    !newCharge.session
                  }
                >
                  {isEditing ? "Update Charge" : "Create Charge"}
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
                <TableHead>Label</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Academic Session</TableHead>
                <TableHead>Semester</TableHead>
                <TableHead>Total Amount</TableHead>
                <TableHead>Date Created</TableHead>
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {charges.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-6">
                    No charges found. Create your first charge.
                  </TableCell>
                </TableRow>
              ) : (
                charges.map((charge, i) => (
                  <TableRow key={i}>
                    <TableCell>{i + 1}</TableCell>
                    <TableCell className="font-medium">
                      {charge.label}
                    </TableCell>
                    <TableCell>{charge.department?.name ?? "N/A"}</TableCell>
                    <TableCell>
                      {charge.session.name}{" "}
                      {charge.session.isActive && "(Active)"}
                    </TableCell>
                    <TableCell>
                      {charge.period.name}{" "}
                      {charge.period.isActive && "(Active)"}
                    </TableCell>
                    <TableCell>
                      ₦{calculateTotalAmount(charge.fees).toLocaleString()}
                    </TableCell>
                    <TableCell>{formatDate(charge.createdAt)}</TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditCharge(charge)}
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
