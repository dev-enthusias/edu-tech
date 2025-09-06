"use client";
import type React from "react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LoginUser } from "@/types/User";
import { loginUser } from "@/functions/User";
import { toast } from "sonner";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { GraduationCap, Heart, Users, Award } from "lucide-react";
import { Separator } from "@/components/ui/separator";

export default function StudentLogin() {
  const router = useRouter();
  const [user, setUser] = useState<LoginUser>({
    email: "",
    password: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await loginUser(user).then(() => router.push("/me"));
      setUser({
        email: "",
        password: "",
      });
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Image
                src={process.env.NEXT_PUBLIC_SCHOOL_LOGO!}
                alt={process.env.NEXT_PUBLIC_SCHOOL_NAME!}
                width={220}
                height={70}
              />
            </div>

            <Button
              variant="outline"
              asChild
              className="hidden sm:flex border-accent text-accent hover:text-white"
            >
              <Link href="/register">
                <GraduationCap className="w-4 h-4 mr-1" />
                Begin Your Application
              </Link>
            </Button>
            {/* </div> */}
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row min-h-[calc(100vh-88px)] lg:px-8">
        {/* Left Side - Information */}
        <div className="lg:w-1/2 p-8 lg:p-12 flex flex-col justify-center">
          <div className="max-w-md mx-auto text-center lg:text-left">
            {/* Heading */}
            <h2 className="text-3xl font-bold text-gray-900 mb-3">
              Welcome to {process.env.NEXT_PUBLIC_SCHOOL_NAME}
            </h2>
            <p className="text-base text-gray-600 mb-6">
              Embark on a transformative learning journey with a community
              committed to excellence in business, hospitality, and professional
              education.
            </p>

            {/* Quick Academy Highlight */}
            <div className="flex items-center space-x-3 p-4 bg-white rounded-lg shadow-sm border hover:border-primary transition">
              <div className="bg-green-100 p-2 rounded-full">
                <Users className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Expert Faculty</h3>
                <p className="text-sm text-gray-600">
                  Learn from seasoned industry leaders shaping global standards.
                </p>
              </div>
            </div>

            {/* Academy Tagline */}
            <p className="mt-6 text-sm text-gray-500 italic">
              "Where innovation meets professional excellence."
            </p>
          </div>
        </div>

        <div className="px-5 lg:hidden">
          <Separator />
        </div>

        <div className="relative lg:w-1/2 p-8 lg:p-12 flex flex-col justify-center bg-[url('/bg.png')] bg-cover bg-center">
          <div className="absolute inset-0 bg-blue-100 z-[-1]" />

          <div className="max-w-md mx-auto w-full">
            <Card className="shadow-lg border-0">
              <CardHeader className="text-center pb-6">
                <CardTitle className="text-2xl font-bold text-gray-900">
                  Application Login
                </CardTitle>
                <CardDescription className="text-gray-600">
                  Access your application portal
                </CardDescription>
              </CardHeader>

              <CardContent>
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label
                      htmlFor="email"
                      className="text-gray-700 font-medium"
                    >
                      Email Address
                    </Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="your.email@example.com"
                      value={user.email}
                      onChange={(e) =>
                        setUser({
                          ...user,
                          email: e.target.value,
                        })
                      }
                      className="h-11"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <Label
                        htmlFor="password"
                        className="text-gray-700 font-medium"
                      >
                        Password
                      </Label>
                      <Link
                        href="/forgot-password"
                        className="text-sm text-green-700 hover:text-green-500 font-medium"
                      >
                        Forgot password?
                      </Link>
                    </div>
                    <Input
                      id="password"
                      name="password"
                      type="password"
                      placeholder="Enter your password"
                      value={user.password}
                      onChange={(e) =>
                        setUser({
                          ...user,
                          password: e.target.value,
                        })
                      }
                      className="h-11"
                      required
                    />
                  </div>

                  <Button
                    onClick={handleSubmit}
                    className="w-full h-11 font-medium"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Signing in..." : "Sign In"}
                  </Button>
                </div>

                <div className="mt-6 text-center">
                  <p className="text-gray-600">
                    {"Don't have an account? "}
                    <Link
                      href="/register"
                      className="text-green-700 hover:text-green-500 font-medium"
                    >
                      Create your student account
                    </Link>
                  </p>
                </div>

                <div className="mt-6 pt-6 border-t border-gray-200">
                  <div className="text-center">
                    <p className="text-xs text-gray-500 mb-2">
                      Need help with your application?
                    </p>
                    <div className="flex justify-center space-x-4 text-xs">
                      <Link
                        href="#"
                        className="text-green-700 hover:text-green-500"
                      >
                        Contact Admissions
                      </Link>
                      <span className="text-gray-300">|</span>
                      <Link
                        href="#"
                        className="text-green-700 hover:text-green-500"
                      >
                        Technical Support
                      </Link>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Mobile Accreditation Logos */}
            <div className="md:hidden mt-6 flex justify-center space-x-4">
              <div className="flex flex-col items-center">
                <div className="bg-white p-2 rounded-lg shadow-sm border">
                  <svg
                    width="50"
                    height="30"
                    viewBox="0 0 600 400"
                    className="text-gray-700"
                  >
                    <g fill="currentColor">
                      <path
                        d="M50 100 L150 100 L200 200 L150 300 L50 300 L100 200 Z"
                        opacity="0.3"
                      />
                      <path d="M100 120 L140 120 L160 160 L140 200 L100 200 L120 160 Z" />
                      <text x="220" y="140" fontSize="24" fontWeight="bold">
                        AMBA
                      </text>
                      <text x="220" y="165" fontSize="12">
                        ASSOCIATION OF MBAs
                      </text>
                    </g>
                  </svg>
                </div>
                <span className="text-xs text-gray-500 mt-1">AMBA</span>
              </div>

              <div className="flex flex-col items-center">
                <div className="bg-white p-2 rounded-lg shadow-sm border">
                  <svg
                    width="50"
                    height="30"
                    viewBox="0 0 600 400"
                    className="text-amber-600"
                  >
                    <g fill="currentColor">
                      <path d="M100 100 L150 80 L200 100 L180 150 L150 170 L120 150 Z" />
                      <path
                        d="M150 90 L170 110 L150 130 L130 110 Z"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      />
                      <text x="220" y="130" fontSize="20" fontWeight="bold">
                        BGA
                      </text>
                      <text x="220" y="150" fontSize="12">
                        BUSINESS GRADUATES
                      </text>
                      <text x="220" y="165" fontSize="12">
                        ASSOCIATION
                      </text>
                    </g>
                  </svg>
                </div>
                <span className="text-xs text-gray-500 mt-1">BGA</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
