"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export default function SuccessPage() {
  const [countdown, setCountdown] = useState(5);
  const router = useRouter();

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          router.push("/");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [router]);

  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-[url('/HeroOne-BkgvqiO8.jpeg')] bg-cover bg-center">
      <div className="w-full max-w-md rounded-xl shadow-sm p-6 md:p-8 bg-white">
        <div className="mb-6">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Registration Successful!
          </h1>
          <p className="text-gray-600 mb-6">
            Your registration has been completed successfully. Please check your
            email for the next steps.
          </p>
        </div>

        <div className="bg-gray-50 rounded-lg p-4 mb-4">
          <p className="text-sm text-gray-600">
            Redirecting to home page in{" "}
            <span className="font-semibold text-blue-600">{countdown}</span>{" "}
            seconds...
          </p>
        </div>

        <button
          onClick={() => router.push("/")}
          className="text-blue-600 hover:text-blue-800 text-sm underline"
        >
          Go to home page now
        </button>
      </div>
    </main>
  );
}
