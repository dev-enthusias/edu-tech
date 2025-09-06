"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import { Fee } from "@/types/Fee";
import { getAllFee } from "@/functions/Fee";
import { toast } from "sonner";

export default function FeesPage() {
  const [fees, setFees] = useState<Fee[]>([]);

  async function getFees() {
    await getAllFee()
      .then((fees) => setFees(fees))
      .catch((error) => toast.error((error as Error).message));
  }
  useEffect(() => {
    getFees();
  }, []);

  return (
    <div className="container mx-auto py-10 px-4">
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-semibold lg:text-3xl lg:font-bold">
            My Fees
          </h1>
        </div>
      </div>

      <Card className="bg-white">
        <CardHeader>
          <CardTitle>All Fees</CardTitle>
          <CardDescription>
            View all outstanding fees to be paid.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Label</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Date Added</TableHead>
                  <TableHead className="text-right">Action</TableHead>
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
                      <TableCell>{formatDate(fee.createdAt)}</TableCell>
                      <TableCell className="text-right">
                        <Button>Pay Now</Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={5}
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
