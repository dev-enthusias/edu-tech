"use client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import Image from "next/image";
import { DollarSign, GraduationCap } from "lucide-react";
import { useEffect, useState } from "react";
import { Fee } from "@/types/Fee";
import { toast } from "sonner";
import { FixedFee } from "@/types/FixedFee";
import { getAllFixedFees } from "@/functions/FixedFee";

export default function ProgrammesPage() {
  const [fixedFees, setFixedFees] = useState<FixedFee>();
  const [programs, setPrograms] = useState<Fee[]>([]);

  useEffect(() => {
    (async () => {
      try {
        await getAllFixedFees().then((fixedFee) => setFixedFees(fixedFee));
        const res = await fetch("/api/fee?landingPage=true");
        const data = await res.json();
        if (!res) throw new Error(data.message);
        setPrograms(data.fees);
      } catch (error) {
        toast.error((error as Error).message);
      }
    })();
  }, []);

  return (
    <main className="min-h-screen bg-[url('/bg.png')] bg-cover bg-center">
      <div className="min-h-screen bg-black/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-10">
          {/* Header */}
          <div className="text-center mb-10">
            <div className="bg-white rounded-xl shadow-lg p-6 max-w-md mx-auto mb-4">
              <Link href="/" className="flex justify-center">
                <Image
                  src={process.env.NEXT_PUBLIC_SCHOOL_LOGO!}
                  alt={process.env.NEXT_PUBLIC_SCHOOL_NAME!}
                  width={300}
                  height={70}
                  className="w-full mx-3"
                />
              </Link>
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">
              {process.env.NEXT_PUBLIC_SCHOOL_NAME!}
            </h1>
            <p className="text-white/90 mb-4 text-lg">Admissions Information</p>
            <Badge
              variant="secondary"
              className="text-lg px-4 py-2 animate-bounce"
            >
              Applications Now Open
            </Badge>
          </div>

          {/* Programme Cards */}
          <div className="grid gap-6 max-w-4xl mx-auto">
            {programs.map((programme, i) => (
              <Card key={i} className="bg-white/95 backdrop-blur-sm shadow-xl">
                <CardHeader>
                  <CardTitle className="text-xl flex items-center gap-2 text-gray-800">
                    <GraduationCap className="text-blue-600" />
                    {programme.department?.name}
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-gray-700 text-base">
                  <div>
                    <p>
                      <strong>Admission Processing Fee:</strong> ₦
                      {fixedFees?.admissionFee.amount.toLocaleString()}
                    </p>
                    <p>
                      <strong>Admission Acceptance Fee:</strong> ₦
                      {fixedFees?.acceptanceFee.amount.toLocaleString()}
                    </p>
                    <p>
                      <strong>School Fees:</strong> ₦
                      {programme.amount.toLocaleString()}
                    </p>
                  </div>
                  <div className="text-end">
                    <Button asChild>
                      <Link href="/register/apply">Apply Now</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
