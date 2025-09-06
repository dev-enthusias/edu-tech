"use client";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

export default function StudentRegistration() {
  const [selectedRoute, setSelectedRoute] = useState("");

  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-[url('/HeroOne-BkgvqiO8.jpeg')] bg-cover bg-center">
      <div className="w-full max-w-md rounded-xl shadow-sm p-6 md:p-8 bg-white">
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <Link href="/" className="flex justify-center">
            <Image
              src={process.env.NEXT_PUBLIC_SCHOOL_LOGO!}
              alt="School Logo"
              width={220}
              height={70}
            />
          </Link>
        </div>

        <form className="space-y-6 my-3">
          <div className="space-y-2">
            <Select
              value={selectedRoute}
              onValueChange={(value) => setSelectedRoute(value)}
            >
              <SelectTrigger id="portal" className="w-full">
                <SelectValue placeholder="Select a portal" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="https://apply.bs.rsu.edu.ng">
                  Application Portal
                </SelectItem>
                <SelectItem value="https://admission.bs.rsu.edu.ng">
                  Admissions Portal
                </SelectItem>
                <SelectItem value="https://academic.bs.rsu.edu.ng">
                  Academic Portal
                </SelectItem>
                <SelectItem value="https://bursary.bs.rsu.edu.ng">
                  Bursary Portal
                </SelectItem>
                <SelectItem value="https://superadmin.bs.rsu.edu.ng">
                  Administration Portal
                </SelectItem>
                <SelectItem value="https://lecturer.bs.rsu.edu.ng">
                  Lecturer Portal
                </SelectItem>
                <SelectItem value="https://student.bs.rsu.edu.ng">
                  Student Portal
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button
            type="submit"
            className="w-full text-white py-2 rounded-lg transition-colors"
            asChild
          >
            <Link href={selectedRoute}>Continue</Link>
          </Button>
        </form>
      </div>
    </main>
  );
}
