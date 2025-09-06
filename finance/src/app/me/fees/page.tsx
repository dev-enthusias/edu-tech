"use client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getAllDepartments } from "@/functions/Department";
import { addNewFee, editFee as EditFee, getAllFee } from "@/functions/Fee";
import { getAllSessions } from "@/functions/Session";
import { formatDate } from "@/lib/utils";
import { Department } from "@/types/Department";
import { Fee, InputFee } from "@/types/Fee";
import { Session } from "@/types/Session";
import { Label } from "@radix-ui/react-label";
import { Edit, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function FeesPage() {
  const [fees, setFees] = useState<Fee[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [newFee, setNewFee] = useState<InputFee>({
    label: "",
    amount: 1000,
    department: "",
    installment: false,
    fixedFee: false,
    installmentable: false,
    session: "",
  });
  const [editFee, setEditFee] = useState<InputFee & { feeId: string }>({
    feeId: "",
    label: "",
    amount: 1000,
    department: "",
    installment: false,
    fixedFee: false,
    installmentable: false,
    session: "",
  });

  async function getSessions() {
    await getAllSessions()
      .then((sess) => setSessions(sess))
      .catch((error) => toast.error((error as Error).message));
  }

  async function getFees() {
    await getAllFee()
      .then((fees) => setFees(fees))
      .catch((error) => toast.error((error as Error).message));
  }

  async function getDepartments() {
    await getAllDepartments()
      .then((departments) => setDepartments(departments))
      .catch((error) => toast.error((error as Error).message));
  }

  useEffect(() => {
    async function fetchData() {
      try {
        await Promise.all([
          getAllFee().then((fees) => setFees(fees)),
          getAllDepartments().then((departments) =>
            setDepartments(departments),
          ),
          getAllSessions().then((sess) => setSessions(sess)),
        ]);
      } catch (error) {
        toast.error((error as Error).message);
      }
    }
    fetchData();
  }, []);

  async function addFee() {
    try {
      if (!newFee.label) throw new Error("Label is required");
      if (newFee.amount < 100) throw new Error("Minimum amount of ₦100");
      await addNewFee(newFee).then(async (message) => {
        await getFees();
        toast.success(message);
      });
    } catch (error) {
      toast.error((error as Error).message);
    }
  }

  async function editFeeId() {
    try {
      if (!editFee.feeId) throw new Error("Fee must have an Id");
      if (!editFee.label) throw new Error("Label is required");
      if (editFee.amount < 100) throw new Error("Minimum amount of ₦100");
      await EditFee(editFee.feeId, editFee).then(async (message) => {
        await getFees();
        toast.success(message);
      });
    } catch (error) {
      toast.error((error as Error).message);
    }
  }

  return (
    <div className="container mx-auto py-10 px-4">
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-semibold lg:text-3xl lg:font-bold">
            Fees
          </h1>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button size={"sm"}>
              <Plus /> Fee
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add new fee</DialogTitle>
              <DialogDescription>
                Add new fees. Click save when you're done.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="label" className="text-left">
                  Label
                </Label>
                <Input
                  id="label"
                  value={newFee.label}
                  onChange={(e) =>
                    setNewFee({ ...newFee, label: e.target.value })
                  }
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="amount" className="text-left">
                  Amount
                </Label>
                <Input
                  id="amount"
                  type="number"
                  value={newFee.amount}
                  onChange={(e) =>
                    setNewFee({ ...newFee, amount: Number(e.target.value) })
                  }
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="department" className="text-left">
                  Department
                </Label>
                <Select
                  onValueChange={(value) =>
                    setNewFee({ ...newFee, department: value })
                  }
                >
                  <SelectTrigger className="col-span-3 w-full">
                    <SelectValue placeholder="Select a department" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value=" ">All Departments</SelectItem>
                    {departments.map((department) => (
                      <SelectItem key={department._id} value={department._id}>
                        {department.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="session" className="text-left">
                  Session
                </Label>
                <Select
                  onValueChange={(value) =>
                    setNewFee({ ...newFee, session: value })
                  }
                >
                  <SelectTrigger className="col-span-3 w-full">
                    <SelectValue placeholder="Select Session" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value=" ">All Session</SelectItem>
                    {sessions.map((session, i) => (
                      <SelectItem key={i} value={session._id}>
                        {session.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="installmentable" className="text-left">
                  Installmentable
                </Label>
                <Switch
                  checked={newFee.installmentable}
                  onCheckedChange={() =>
                    setNewFee({
                      ...newFee,
                      installmentable: !newFee.installmentable,
                    })
                  }
                  className="bg-gradient-to-l from-gray-300"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="installment" className="text-left">
                  Installment
                </Label>
                <Switch
                  checked={newFee.installment}
                  onCheckedChange={() =>
                    setNewFee({ ...newFee, installment: !newFee.installment })
                  }
                  className="bg-gradient-to-l from-gray-300"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="fixedFee" className="text-left">
                  Fixed Fee
                </Label>
                <Switch
                  checked={newFee.fixedFee}
                  onCheckedChange={() =>
                    setNewFee({ ...newFee, fixedFee: !newFee.fixedFee })
                  }
                  className="bg-gradient-to-l from-gray-300"
                />
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button type="submit" onClick={addFee}>
                  Save
                </Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="bg-white">
        <CardHeader>
          <CardTitle>All Fees</CardTitle>
          <CardDescription>View and manage all fees.</CardDescription>
          <CardDescription>
            <p className="font-bold">Required Fees:</p>
            <ul className="list-disc ml-5">
              <li>
                <span className="font-bold">Admission Processing</span>
              </li>
              <li>
                <span className="font-bold">Admission Acceptance Fee</span>
              </li>
              <li>
                <span className="font-bold">Portal Gateway</span>
              </li>
              <li>
                <span className="font-bold">SSCE Verification</span>
              </li>
            </ul>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table className="w-full">
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Label</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Session</TableHead>
                  <TableHead>Installmentable</TableHead>
                  <TableHead>Installment</TableHead>
                  <TableHead>Fixed Fee</TableHead>
                  <TableHead>Date Added</TableHead>
                  <TableHead className="text-left">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {fees.length > 0 ? (
                  fees.map((fee, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium">{i + 1}</TableCell>
                      <TableCell>{fee.label}</TableCell>
                      <TableCell>
                        ₦{Number(fee.amount).toLocaleString()}
                      </TableCell>
                      <TableCell>
                        {fee.department ? fee.department.name : "N/A"}
                      </TableCell>
                      <TableCell>
                        {fee.session.name} {fee.session.isActive && "(Active)"}
                      </TableCell>
                      <TableCell>
                        {fee.installmentable ? "Yes" : "No"}
                      </TableCell>
                      <TableCell>{fee.installment ? "Yes" : "No"}</TableCell>
                      <TableCell>{fee.fixedFee ? "Yes" : "No"}</TableCell>
                      <TableCell>{formatDate(fee.createdAt)}</TableCell>
                      <TableCell className="text-left">
                        <Dialog
                          onOpenChange={(open) =>
                            !open &&
                            setEditFee({
                              feeId: "",
                              label: "",
                              amount: 1000,
                              department: "",
                              installment: false,
                              fixedFee: false,
                              installmentable: false,
                              session: "",
                            })
                          }
                        >
                          <DialogTrigger asChild>
                            <Button
                              variant={"ghost"}
                              size="sm"
                              onClick={() => {
                                setEditFee({
                                  feeId: fee._id,
                                  label: fee.label,
                                  amount: fee.amount,
                                  department: fee.department?._id,
                                  installment: fee.installment,
                                  fixedFee: fee.fixedFee,
                                  installmentable: fee.installmentable,
                                  session: fee.session._id,
                                });
                              }}
                            >
                              <Edit /> Edit
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="sm:max-w-[425px]">
                            <DialogHeader>
                              <DialogTitle>Edit fee</DialogTitle>
                              <DialogDescription></DialogDescription>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                              <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="label" className="text-left">
                                  Label
                                </Label>
                                <Input
                                  id="label"
                                  value={editFee.label}
                                  onChange={(e) =>
                                    setEditFee({
                                      ...editFee,
                                      label: e.target.value,
                                    })
                                  }
                                  className="col-span-3"
                                />
                              </div>
                              <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="amount" className="text-left">
                                  Amount
                                </Label>
                                <Input
                                  id="amount"
                                  type="number"
                                  value={editFee.amount}
                                  onChange={(e) =>
                                    setEditFee({
                                      ...editFee,
                                      amount: Number(e.target.value),
                                    })
                                  }
                                  className="col-span-3"
                                />
                              </div>
                              <div className="grid grid-cols-4 items-center gap-4">
                                <Label
                                  htmlFor="department"
                                  className="text-left"
                                >
                                  Department
                                </Label>
                                <Select
                                  defaultValue={editFee.department}
                                  onValueChange={(value) =>
                                    setEditFee({
                                      ...editFee,
                                      department: value,
                                    })
                                  }
                                >
                                  <SelectTrigger className="col-span-3 w-full">
                                    <SelectValue placeholder="Select a department" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value=" ">
                                      All Departments
                                    </SelectItem>
                                    {departments.map((department) => (
                                      <SelectItem
                                        key={department._id}
                                        value={department._id}
                                      >
                                        {department.name}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                              <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="session" className="text-left">
                                  Session
                                </Label>
                                <Select
                                  value={editFee.session}
                                  onValueChange={(value) =>
                                    setEditFee({ ...editFee, session: value })
                                  }
                                >
                                  <SelectTrigger className="col-span-3 w-full">
                                    <SelectValue placeholder="Select Session" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value=" ">
                                      All Session
                                    </SelectItem>
                                    {sessions.map((session, i) => (
                                      <SelectItem key={i} value={session._id}>
                                        {session.name}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                              <div className="grid grid-cols-4 items-center gap-4">
                                <Label
                                  htmlFor="installmentable"
                                  className="text-left"
                                >
                                  Installmentable
                                </Label>
                                <Switch
                                  checked={editFee.installmentable}
                                  onCheckedChange={() =>
                                    setEditFee({
                                      ...editFee,
                                      installmentable: !editFee.installmentable,
                                    })
                                  }
                                  className="bg-gradient-to-l from-gray-300"
                                />
                              </div>
                              <div className="grid grid-cols-4 items-center gap-4">
                                <Label
                                  htmlFor="installment"
                                  className="text-left"
                                >
                                  Installment
                                </Label>
                                <Switch
                                  checked={editFee.installment}
                                  onCheckedChange={() =>
                                    setEditFee({
                                      ...editFee,
                                      installment: !editFee.installment,
                                    })
                                  }
                                  className="bg-gradient-to-l from-gray-300"
                                />
                              </div>
                              <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="fixedFee" className="text-left">
                                  Fixed Fee
                                </Label>
                                <Switch
                                  checked={editFee.fixedFee}
                                  onCheckedChange={() =>
                                    setEditFee({
                                      ...editFee,
                                      fixedFee: !editFee.fixedFee,
                                    })
                                  }
                                  className="bg-gradient-to-l from-gray-300"
                                />
                              </div>
                            </div>
                            <DialogFooter>
                              <DialogClose asChild>
                                <Button type="submit" onClick={editFeeId}>
                                  Save
                                </Button>
                              </DialogClose>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="text-center py-6 text-muted-foreground"
                    >
                      No fee found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
