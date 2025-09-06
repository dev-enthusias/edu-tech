import type { StepIndicatorProps } from "@/types/StepIndicatorProp";
import { CheckCircle2 } from "lucide-react";

export function StepIndicator({ currentStep, totalSteps }: StepIndicatorProps) {
  const steps = [
    { number: 1, label: "Personal Information", shortLabel: "Personal" },
    { number: 2, label: "Educational Information", shortLabel: "Education" },
    { number: 3, label: "Review & Submit", shortLabel: "Review" },
  ];

  return (
    <div className="flex justify-center px-4">
      <div className="flex items-center w-full max-w-2xl">
        {steps.map((step, index) => (
          <div key={step.number} className="flex items-center flex-1">
            <div className="flex flex-col items-center flex-1">
              <div
                className={`flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-full border-2 ${
                  currentStep >= step.number
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-muted-foreground text-muted-foreground"
                }`}
              >
                {currentStep > step.number ? (
                  <CheckCircle2 className="h-4 w-4 sm:h-6 sm:w-6" />
                ) : (
                  <span className="text-xs sm:text-sm font-medium">
                    {step.number}
                  </span>
                )}
              </div>
              <span
                className={`mt-1 sm:mt-2 text-xs sm:text-sm text-center px-1 ${
                  currentStep >= step.number
                    ? "text-primary font-medium"
                    : "text-muted-foreground"
                }`}
              >
                <span className="hidden sm:inline">{step.label}</span>
                <span className="sm:hidden">{step.shortLabel}</span>
              </span>
            </div>

            {index < steps.length - 1 && (
              <div
                className={`h-0.5 mx-1 sm:mx-2 flex-1 max-w-12 sm:max-w-20 ${
                  currentStep > index + 1 ? "bg-primary" : "bg-muted"
                }`}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
