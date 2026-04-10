"use client";

import { useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useExamFormStore } from "@/lib/store";
import { StepBasicInfo } from "./step-basic-info";
import { StepQuestionSets } from "./step-question-sets";
import { cn } from "@/lib/utils";

const steps = [
  { id: 1, title: "Basic Info", description: "Exam details and timing" },
  { id: 2, title: "Question Sets", description: "Add questions to your exam" },
];

export function CreateExamForm() {
  const { step, resetForm } = useExamFormStore();

  // Reset form when component unmounts
  useEffect(() => {
    return () => {
      // Only reset if navigating away, not during normal step changes
    };
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Create Online Test</h1>
        <p className="text-muted-foreground">
          Set up a new assessment for candidates
        </p>
      </div>

      {/* Stepper */}
      <div className="flex items-center gap-4">
        {steps.map((s, index) => (
          <div key={s.id} className="flex items-center">
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium",
                  step >= s.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                )}
              >
                {s.id}
              </div>
              <div>
                <p
                  className={cn(
                    "text-sm font-medium",
                    step >= s.id ? "text-foreground" : "text-muted-foreground"
                  )}
                >
                  {s.title}
                </p>
                <p className="text-xs text-muted-foreground">{s.description}</p>
              </div>
            </div>
            {index < steps.length - 1 && (
              <div
                className={cn(
                  "mx-4 h-[2px] w-12",
                  step > s.id ? "bg-primary" : "bg-muted"
                )}
              />
            )}
          </div>
        ))}
      </div>

      {/* Form Content */}
      <Card>
        <CardHeader>
          <CardTitle>
            {step === 1 ? "Step 1: Basic Information" : "Step 2: Question Sets"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {step === 1 && <StepBasicInfo />}
          {step === 2 && <StepQuestionSets />}
        </CardContent>
      </Card>
    </div>
  );
}
