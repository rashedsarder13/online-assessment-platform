"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useExamFormStore } from "@/lib/store";
import { StepBasicInfo } from "./step-basic-info";
import { StepQuestionSets } from "./step-question-sets";
import { cn } from "@/lib/utils";
import { CheckCircle2 } from "lucide-react";

// Module-level constants (block-scoped, not hoisted beyond this file)
const STEPS = [
  { id: 1, title: "Basic Info" },
  { id: 2, title: "Questions" },
] as const;

export function CreateExamForm() {
  const { step, resetForm } = useExamFormStore();

  useEffect(() => {
    return () => {
      // cleanup placeholder
    };
  }, []);

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6">
      {/* Stepper card */}
      <div className="bg-card border rounded-lg p-5 md:p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold">Manage Online Test</h1>

            {/* Step indicators */}
            <div className="flex items-center gap-2 mt-3">
              {STEPS.map(function renderStep(s, index) {
                const isCompleted = step > s.id;
                const isCurrent = step === s.id;

                return (
                  <div key={s.id} className="flex items-center">
                    <div className="flex items-center gap-2">
                      {isCompleted ? (
                        <CheckCircle2 className="h-6 w-6 text-primary fill-primary" />
                      ) : (
                        <div
                          className={cn(
                            "flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium",
                            isCurrent
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted text-muted-foreground"
                          )}
                        >
                          {s.id}
                        </div>
                      )}
                      <span
                        className={cn(
                          "text-sm",
                          isCurrent || isCompleted
                            ? "text-primary font-medium"
                            : "text-muted-foreground"
                        )}
                      >
                        {s.title}
                      </span>
                    </div>
                    {index < STEPS.length - 1 && (
                      <div
                        className={cn(
                          "mx-3 h-[2px] w-12 md:w-20",
                          isCompleted ? "bg-primary" : "bg-muted"
                        )}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <Link href="/employer/dashboard">
            <Button variant="outline" size="sm">
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </div>

      {/* Form Content */}
      {step === 1 && <StepBasicInfo />}
      {step === 2 && <StepQuestionSets />}
    </div>
  );
}
