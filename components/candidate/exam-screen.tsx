"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Clock,
  AlertTriangle,
  Monitor,
  ChevronLeft,
  ChevronRight,
  Send,
} from "lucide-react";
import { useExamTimer } from "@/hooks/use-exam-timer";
import { useBehaviorTracking } from "@/hooks/use-behavior-tracking";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import type { Question, Exam, CandidateExam } from "@/lib/types";

interface ExamScreenProps {
  candidateExamId: string;
}

type AnswerType = string | string[];

export function ExamScreen({ candidateExamId }: ExamScreenProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [examData, setExamData] = useState<{
    candidateExam: CandidateExam;
    examDetails: Exam;
  } | null>(null);
  const [answers, setAnswers] = useState<Record<string, AnswerType>>({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [showWarningDialog, setShowWarningDialog] = useState(false);
  const [warningMessage, setWarningMessage] = useState("");

  // Get all questions from all question sets
  const allQuestions: Question[] =
    examData?.examDetails.questionSets.flatMap((qs) => qs.questions) || [];
  const currentQuestion = allQuestions[currentQuestionIndex];

  // Handle time up
  const handleTimeUp = useCallback(async () => {
    if (!examData || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await fetch(`/api/candidate/exams/${candidateExamId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers,
          tabSwitchCount: behaviorState.tabSwitchCount,
          fullscreenExitCount: behaviorState.fullscreenExitCount,
        }),
      });

      router.push("/candidate/dashboard");
    } catch (error) {
      console.error("[Akij iBos] Auto-submit failed:", error);
    }
  }, [candidateExamId, answers, isSubmitting, router]);

  const timer = useExamTimer({
    durationMinutes: examData?.examDetails.duration || 60,
    startedAt: examData?.candidateExam.startedAt,
    onTimeUp: handleTimeUp,
  });

  const behaviorState = useBehaviorTracking({
    enabled: !!examData && !isSubmitting,
    onTabSwitch: () => {
      setWarningMessage(
        "Tab switch detected! This activity has been recorded."
      );
      setShowWarningDialog(true);
    },
    onFullscreenExit: () => {
      setWarningMessage(
        "Fullscreen exit detected! Please remain in fullscreen mode."
      );
      setShowWarningDialog(true);
    },
  });

  // Fetch exam data and start exam
  useEffect(() => {
    async function initExam() {
      try {
        // Start the exam
        const startResponse = await fetch(
          `/api/candidate/exams/${candidateExamId}/start`,
          { method: "POST" }
        );
        const startResult = await startResponse.json();

        if (!startResult.success) {
          router.push("/candidate/dashboard");
          return;
        }

        // Fetch exam details
        const examResponse = await fetch(
          `/api/exams/${startResult.data.examId}`
        );
        const examResult = await examResponse.json();

        if (!examResult.success) {
          router.push("/candidate/dashboard");
          return;
        }

        setExamData({
          candidateExam: startResult.data,
          examDetails: examResult.data,
        });

        // Load any existing answers
        if (startResult.data.answers) {
          setAnswers(startResult.data.answers);
        }

        // Try to enter fullscreen
        try {
          await document.documentElement.requestFullscreen();
        } catch {
          // Fullscreen not supported or denied
        }
      } catch (error) {
        console.error("[Akij iBos] Failed to initialize exam:", error);
        router.push("/candidate/dashboard");
      } finally {
        setIsLoading(false);
      }
    }

    initExam();
  }, [candidateExamId, router]);

  const handleAnswerChange = (questionId: string, value: AnswerType) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleCheckboxChange = (
    questionId: string,
    option: string,
    checked: boolean
  ) => {
    setAnswers((prev) => {
      const current = (prev[questionId] as string[]) || [];
      if (checked) {
        return { ...prev, [questionId]: [...current, option] };
      } else {
        return {
          ...prev,
          [questionId]: current.filter((o) => o !== option),
        };
      }
    });
  };

  const handleSubmit = async () => {
    if (!examData) return;

    setIsSubmitting(true);
    try {
      await fetch(`/api/candidate/exams/${candidateExamId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers,
          tabSwitchCount: behaviorState.tabSwitchCount,
          fullscreenExitCount: behaviorState.fullscreenExitCount,
        }),
      });

      // Exit fullscreen
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      }

      router.push("/candidate/dashboard");
    } catch (error) {
      console.error("[Akij iBos] Submit failed:", error);
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Spinner className="h-8 w-8" />
          <p className="text-muted-foreground">Loading exam...</p>
        </div>
      </div>
    );
  }

  if (!examData || !currentQuestion) {
    return null;
  }

  const progress = ((currentQuestionIndex + 1) / allQuestions.length) * 100;
  const answeredCount = Object.keys(answers).filter(
    (key) => answers[key] && (Array.isArray(answers[key]) ? (answers[key] as string[]).length > 0 : answers[key])
  ).length;

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background border-b">
        <div className="container flex items-center justify-between h-16">
          <div className="flex items-center gap-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-sm">
              Ai
            </div>
            <div>
              <h1 className="font-semibold">{examData.examDetails.title}</h1>
              <p className="text-xs text-muted-foreground">
                Question {currentQuestionIndex + 1} of {allQuestions.length}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            {/* Behavior indicators */}
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1">
                <Monitor className="h-4 w-4" />
                <span
                  className={cn(
                    behaviorState.tabSwitchCount > 0 && "text-destructive font-medium"
                  )}
                >
                  {behaviorState.tabSwitchCount} tab switches
                </span>
              </div>
              <div className="flex items-center gap-1">
                <AlertTriangle className="h-4 w-4" />
                <span
                  className={cn(
                    behaviorState.fullscreenExitCount > 0 &&
                      "text-destructive font-medium"
                  )}
                >
                  {behaviorState.fullscreenExitCount} exits
                </span>
              </div>
            </div>

            {/* Timer */}
            <div
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-lg font-bold",
                timer.isCritical
                  ? "bg-destructive text-destructive-foreground animate-pulse"
                  : timer.isWarning
                  ? "bg-yellow-500 text-white"
                  : "bg-primary/10 text-primary"
              )}
            >
              <Clock className="h-5 w-5" />
              {timer.formattedTime}
            </div>
          </div>
        </div>
        <Progress value={progress} className="h-1" />
      </header>

      {/* Main Content */}
      <main className="container py-8 max-w-3xl">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <Badge variant="outline">
                {currentQuestion.type === "radio"
                  ? "Single Choice"
                  : currentQuestion.type === "checkbox"
                  ? "Multiple Choice"
                  : "Written Answer"}
              </Badge>
              <span className="text-sm text-muted-foreground">
                {answeredCount} of {allQuestions.length} answered
              </span>
            </div>
            <CardTitle className="text-xl mt-4">{currentQuestion.title}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Radio Question */}
            {currentQuestion.type === "radio" && currentQuestion.options && (
              <RadioGroup
                value={(answers[currentQuestion.id] as string) || ""}
                onValueChange={(value) =>
                  handleAnswerChange(currentQuestion.id, value)
                }
              >
                {currentQuestion.options.map((option, index) => (
                  <div
                    key={index}
                    className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <RadioGroupItem value={option} id={`option-${index}`} />
                    <Label
                      htmlFor={`option-${index}`}
                      className="flex-1 cursor-pointer"
                    >
                      {option}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            )}

            {/* Checkbox Question */}
            {currentQuestion.type === "checkbox" && currentQuestion.options && (
              <div className="space-y-3">
                {currentQuestion.options.map((option, index) => {
                  const selectedOptions =
                    (answers[currentQuestion.id] as string[]) || [];
                  return (
                    <div
                      key={index}
                      className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <Checkbox
                        id={`option-${index}`}
                        checked={selectedOptions.includes(option)}
                        onCheckedChange={(checked) =>
                          handleCheckboxChange(
                            currentQuestion.id,
                            option,
                            checked as boolean
                          )
                        }
                      />
                      <Label
                        htmlFor={`option-${index}`}
                        className="flex-1 cursor-pointer"
                      >
                        {option}
                      </Label>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Text Question */}
            {currentQuestion.type === "text" && (
              <Textarea
                placeholder="Type your answer here..."
                value={(answers[currentQuestion.id] as string) || ""}
                onChange={(e) =>
                  handleAnswerChange(currentQuestion.id, e.target.value)
                }
                className="min-h-[150px]"
              />
            )}
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-6">
          <Button
            variant="outline"
            onClick={() => setCurrentQuestionIndex((prev) => prev - 1)}
            disabled={currentQuestionIndex === 0}
          >
            <ChevronLeft className="h-4 w-4 mr-2" />
            Previous
          </Button>

          <div className="flex items-center gap-2">
            {allQuestions.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentQuestionIndex(index)}
                className={cn(
                  "h-8 w-8 rounded-full text-sm font-medium transition-colors",
                  index === currentQuestionIndex
                    ? "bg-primary text-primary-foreground"
                    : answers[allQuestions[index].id]
                    ? "bg-green-500 text-white"
                    : "bg-muted hover:bg-muted/80"
                )}
              >
                {index + 1}
              </button>
            ))}
          </div>

          {currentQuestionIndex === allQuestions.length - 1 ? (
            <Button onClick={() => setShowSubmitDialog(true)}>
              <Send className="h-4 w-4 mr-2" />
              Submit Exam
            </Button>
          ) : (
            <Button
              onClick={() => setCurrentQuestionIndex((prev) => prev + 1)}
            >
              Next
              <ChevronRight className="h-4 w-4 ml-2" />
            </Button>
          )}
        </div>
      </main>

      {/* Submit Confirmation Dialog */}
      <AlertDialog open={showSubmitDialog} onOpenChange={setShowSubmitDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Submit Exam?</AlertDialogTitle>
            <AlertDialogDescription>
              You have answered {answeredCount} out of {allQuestions.length}{" "}
              questions. Are you sure you want to submit your exam? This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Review Answers</AlertDialogCancel>
            <AlertDialogAction onClick={handleSubmit} disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Spinner className="mr-2" />
                  Submitting...
                </>
              ) : (
                "Submit Exam"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Warning Dialog */}
      <AlertDialog open={showWarningDialog} onOpenChange={setShowWarningDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              Warning
            </AlertDialogTitle>
            <AlertDialogDescription>{warningMessage}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction
              onClick={() => {
                setShowWarningDialog(false);
                behaviorState.enterFullscreen();
              }}
            >
              I Understand
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
