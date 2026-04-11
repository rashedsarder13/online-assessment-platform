"use client";

import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useExamFormStore } from "@/lib/store";
import { Pencil } from "lucide-react";

// Validation schema — block-scoped at module level
const basicInfoSchema = z
  .object({
    title: z.string().min(1, "Title is required"),
    totalCandidates: z.coerce.number().min(1, "At least 1 candidate required"),
    totalSlots: z.coerce.number().min(1, "At least 1 slot required"),
    totalQuestionSets: z.coerce.number().min(1, "At least 1 question set"),
    questionType: z.enum(["checkbox", "radio", "text"]),
    startTime: z.string().min(1, "Start time is required"),
    endTime: z.string().min(1, "End time is required"),
    duration: z.coerce.number().min(1, "Duration must be at least 1 minute"),
    negativeMarking: z.boolean(),
  })
  .superRefine(function validateTimes(values, context) {
    const start = new Date(values.startTime).getTime();
    const end = new Date(values.endTime).getTime();

    if (Number.isFinite(start) && Number.isFinite(end) && end <= start) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["endTime"],
        message: "End time must be after the start time",
      });
    }
  });

type BasicInfoFormValues = z.infer<typeof basicInfoSchema>;

export function StepBasicInfo() {
  const router = useRouter();
  const { formData, updateFormData, setStep } = useExamFormStore();
  const [isViewMode, setIsViewMode] = useState(
    // Show view mode if basic info was already saved
    Boolean(formData.title && formData.startTime)
  );

  function toDateTimeLocalValue(date: Date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  }

  const now = new Date();
  const defaultStartTime = toDateTimeLocalValue(now);
  const defaultEndTime = toDateTimeLocalValue(
    new Date(now.getTime() + (formData.duration || 60) * 60 * 1000)
  );

  const form = useForm<BasicInfoFormValues>({
    resolver: zodResolver(basicInfoSchema),
    defaultValues: {
      title: formData.title,
      totalCandidates: formData.totalCandidates || 1,
      totalSlots: formData.totalSlots || 1,
      totalQuestionSets: formData.totalQuestionSets || formData.questionSets.length || 1,
      questionType: formData.questionType,
      startTime: formData.startTime || defaultStartTime,
      endTime: formData.endTime || defaultEndTime,
      duration: formData.duration || 60,
      negativeMarking: formData.negativeMarking,
    },
  });

  const startTime = form.watch("startTime");
  const endTime = form.watch("endTime");

  useEffect(() => {
    if (!startTime || !endTime) return;

    const startMs = new Date(startTime).getTime();
    const endMs = new Date(endTime).getTime();

    if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs <= startMs) {
      return;
    }

    const computedDuration = Math.max(1, Math.round((endMs - startMs) / 60000));
    if (form.getValues("duration") !== computedDuration) {
      form.setValue("duration", computedDuration, {
        shouldValidate: true,
      });
    }
  }, [startTime, endTime, form]);

  // Closure: captures updateFormData, setStep, setIsViewMode
  const onSubmit = useCallback(
    function handleBasicInfoSubmit(data: BasicInfoFormValues) {
      const startMs = new Date(data.startTime).getTime();
      const endMs = new Date(data.endTime).getTime();
      const computedDuration =
        Number.isFinite(startMs) && Number.isFinite(endMs) && endMs > startMs
          ? Math.max(1, Math.round((endMs - startMs) / 60000))
          : data.duration;

      updateFormData({ ...data, duration: computedDuration });
      setIsViewMode(true);
    },
    [updateFormData]
  );

  const handleSaveAndContinue = useCallback(
    function proceedToQuestions() {
      setStep(2);
    },
    [setStep]
  );

  const handleCancel = useCallback(
    function goBack() {
      router.push("/employer/dashboard");
    },
    [router]
  );

  // Function declaration (hoisted) — available throughout component
  function formatQuestionType(type: string) {
    const typeMap: Record<string, string> = {
      radio: "MCQ",
      checkbox: "Checkbox",
      text: "Text",
    };
    return typeMap[type] || type;
  }

  // View mode: show saved basic info
  if (isViewMode) {
    return (
      <div className="bg-card border rounded-lg p-5 md:p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold">Basic Information</h2>
          <button
            onClick={() => setIsViewMode(false)}
            className="flex items-center gap-1.5 text-sm text-primary hover:text-primary/80 transition-colors"
          >
            <Pencil className="h-4 w-4" />
            Edit
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <p className="text-sm text-muted-foreground">Online Test Title</p>
            <p className="font-medium">{formData.title}</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Total Candidates</p>
              <p className="font-semibold">
                {formData.totalCandidates.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Slots</p>
              <p className="font-semibold">{formData.totalSlots}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">
                Total Question Set
              </p>
              <p className="font-semibold">{formData.totalQuestionSets || "—"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">
                Duration Per Slots (Minutes)
              </p>
              <p className="font-semibold">{formData.duration}</p>
            </div>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">Question Type</p>
            <p className="font-medium">
              {formatQuestionType(formData.questionType)}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-8 pt-6 border-t">
          <Button variant="outline" onClick={handleCancel}>
            Cancel
          </Button>
          <Button
            className="bg-primary hover:bg-primary/90 text-white"
            onClick={handleSaveAndContinue}
          >
            Save & Continue
          </Button>
        </div>
      </div>
    );
  }

  // Edit mode form
  return (
    <div className="bg-card border rounded-lg p-5 md:p-6">
      <h2 className="text-lg font-bold mb-6">Basic Information</h2>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Online Test Title <span className="text-destructive">*</span>
                </FormLabel>
                <FormControl>
                  <Input placeholder="Enter online test title" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="totalCandidates"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Total Candidates{" "}
                    <span className="text-destructive">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min={1}
                      placeholder="Enter total candidates"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="totalSlots"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Total Slots <span className="text-destructive">*</span>
                  </FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={String(field.value)}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select total slots" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function renderSlot(n) {
                        return (
                          <SelectItem key={n} value={String(n)}>
                            {n}
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="totalQuestionSets"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Total Question Set{" "}
                    <span className="text-destructive">*</span>
                  </FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={String(field.value)}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select total question set" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {[1, 2, 3, 4, 5].map(function renderQS(n) {
                        return (
                          <SelectItem key={n} value={String(n)}>
                            {n}
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="questionType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Question Type <span className="text-destructive">*</span>
                  </FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select question type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="radio">MCQ (Single Choice)</SelectItem>
                      <SelectItem value="checkbox">
                        Checkbox (Multiple Choice)
                      </SelectItem>
                      <SelectItem value="text">Text (Written Answer)</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormField
              control={form.control}
              name="startTime"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Start Time <span className="text-destructive">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="datetime-local"
                      placeholder="Enter start time"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="endTime"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    End Time <span className="text-destructive">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="datetime-local"
                      placeholder="Enter end time"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="duration"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Duration</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min={1}
                      placeholder="Duration Time"
                      {...field}
                      disabled
                      readOnly
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-6 border-t">
            <Button type="button" variant="outline" onClick={handleCancel}>
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-primary hover:bg-primary/90 text-white"
            >
              Save & Continue
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
