"use client";
import { EducationalInfoForm } from "@/components/application/educational-info-form";
import { PersonalInfoForm } from "@/components/application/personal-info-form";
import { StepIndicator } from "@/components/application/step-indicator";
import { ReviewForm } from "@/components/application/review-form";
import { createNewApplication } from "@/functions/Application";
import { InputApplicationData } from "@/types/Application";
import { Card, CardContent } from "@/components/ui/card";
import { useUserStore } from "@/lib/userStore";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Fee } from "@/types/Fee";
import { toast } from "sonner";

export default function NewApplicationPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const { user, loadUserFromCookie } = useUserStore();
  const [applicationData, setApplicationData] = useState<InputApplicationData>({
    lga: "",
    campus: "",
    program: "",
    nextOfKin: "",
    dateOfBirth: "",
    stateOfOrigin: "",
    contactAddress: "",
    nextOfKinPhone: "",
    secondaryResults: [
      {
        examType: "",
        examNumber: "",
        examYear: "",
        subjects: Array(9).fill({ subject: "", grade: "" }),
      },
    ],
    documents: [],
    termsAccepted: false,
  });

  useEffect(() => {
    if (!user) loadUserFromCookie();
  }, [user, loadUserFromCookie]);

  useEffect(() => {
    if (user && !user.photo) {
      toast.error("You must upload a photo");
      router.push("/me");
    }
  }, [user]);

  const updateApplicationData = (data: Partial<InputApplicationData>) => {
    setApplicationData((prev) => ({ ...prev, ...data }));
  };

  const handleNext = () => {
    setCurrentStep((prev) => Math.min(prev + 1, 3));
  };

  const handlePrevious = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  async function handleSubmit(fees: Fee[]) {
    if (!user?.email) return;
    await createNewApplication(applicationData, fees)
      .then((data) => {
        // toast.success(data?.message);
        // router.push(`/me/payments/${data.transaction}/${data.amount}`);
        // console.log(data);
      })
      .catch((error) => toast.error((error as Error).message));
  }

  return (
    <div className="container mx-auto py-10 px-4">
      <h1 className="text-3xl font-bold text-center mb-8">Application Form</h1>

      <StepIndicator currentStep={currentStep} totalSteps={3} />

      <Card className="mt-8 max-w-3xl mx-auto bg-white">
        <CardContent className="pt-6">
          {currentStep === 1 && (
            <PersonalInfoForm
              applicationData={applicationData}
              updateData={updateApplicationData}
              onNext={handleNext}
              onPrevious={handlePrevious}
            />
          )}

          {currentStep === 2 && (
            <EducationalInfoForm
              applicationData={applicationData}
              updateData={updateApplicationData}
              onNext={handleNext}
              onPrevious={handlePrevious}
            />
          )}

          {currentStep === 3 && (
            <ReviewForm
              applicationData={applicationData}
              updateData={updateApplicationData}
              onPrevious={handlePrevious}
              onSubmit={handleSubmit}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
