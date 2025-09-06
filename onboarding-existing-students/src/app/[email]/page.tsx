"use client";
import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import Link from "next/link";
import Image from "next/image";
import { Department as IDepartment } from "@/types/Department";
import { useParams, useRouter } from "next/navigation";

export default function OnboardingPage() {
  const params = useParams();
  const router = useRouter();
  const [departments, setDepartments] = useState<IDepartment[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    matricNo: "",
    department: "",
  });

  useEffect(() => {
    const getUserInfo = async () => {
      if (typeof params.email !== "string") return;
      const res = await fetch(`/api/student?email=${params.email}`);
      const data = await res.json();
      if (!res.ok) {
        toast.error("An Error Occured");
        return router.push("/");
      }
      setFormData({
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        matricNo: data.matricNo,
        department: data.department,
      });
    };
    getUserInfo();
  }, [params.email]);

  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const response = await fetch("/api/department");
        const data = await response.json();
        setDepartments(data.departments);
      } catch (error) {
        toast.error("Failed to fetch departments");
      }
    };
    fetchDepartments();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/onboard", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          fullName: formData.fullName,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to onboard student");
      }

      toast.success("Student onboarded successfully");
      setFormData({
        fullName: "",
        email: "",
        phone: "",
        matricNo: "",
        department: "",
      });
      router.push("/success");
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSelectChange = (value: string) => {
    setFormData({ ...formData, department: value });
  };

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
          <h1 className="text-2xl font-bold text-center my-4">
            Onboard Existing Student
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="fullName">Full Name</Label>
            <Input
              id="fullName"
              name="fullName"
              type="text"
              placeholder="Enter Full Name"
              value={formData.fullName}
              onChange={handleChange}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="your.email@example.com"
              value={formData.email}
              onChange={handleChange}
              readOnly
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number</Label>
            <Input
              id="phone"
              name="phone"
              type="text"
              placeholder="Enter phone number"
              value={formData.phone}
              onChange={handleChange}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="matricNo">Matric Number</Label>
            <Input
              id="matricNo"
              name="matricNo"
              type="text"
              placeholder="Enter matric number"
              value={formData.matricNo}
              onChange={handleChange}
              readOnly
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="department">Program</Label>
            <Input
              id="department"
              name="department"
              type="text"
              // placeholder="Enter Prog number"
              value={
                departments.find((dpt) => dpt._id === formData.department)?.name
              }
              // onChange={handleChange}
              readOnly
            />
          </div>

          <Button
            type="submit"
            className="w-full text-white py-2 rounded-lg transition-colors"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Onboarding..." : "Onboard"}
          </Button>
        </form>
      </div>
    </main>
  );
}
