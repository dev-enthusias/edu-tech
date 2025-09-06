"use client";
import Link from "next/link";
import Image from "next/image";

export default function OnboardingPage() {
  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-[url('/bg.png')] bg-cover bg-center">
      <div className="w-full max-w-md rounded-xl shadow-sm p-6 md:p-8 bg-white">
        <div className="">
          <Link href="/" className="flex justify-center">
            <Image
              src={process.env.NEXT_PUBLIC_SCHOOL_LOGO!}
              alt="School Logo"
              width={220}
              height={70}
            />
          </Link>
          <div className="text-center mt-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              Welcome to RSU Business School
            </h1>
            <p className="text-lg text-gray-600">
              Please check your email for further instructions.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
