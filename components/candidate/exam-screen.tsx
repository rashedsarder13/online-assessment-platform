"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { AlertTriangle, Clock, XCircle, BadgeCheck, Undo2, Redo2, List } from "lucide-react";
import { useExamTimer } from "@/hooks/use-exam-timer";
import { useBehaviorTracking } from "@/hooks/use-behavior-tracking";
import { Spinner } from "@/components/ui/spinner";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { apiGet, apiPost, getApiErrorMessage } from "@/lib/api-client";
import type { Question, Exam, CandidateExam } from "@/lib/types";

interface ExamScreenProps {
  candidateExamId: string;
}

type AnswerType = string | string[];

/* ------------------------------------------------------------------ */
/*  Decorative rich-text area (for "text" question type) matching figma */
/* ------------------------------------------------------------------ */
function RichTextArea({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="border rounded-lg overflow-hidden">
      <div className="flex items-center gap-1 px-3 py-2 border-b bg-muted/30">
        <button type="button" className="p-1 text-muted-foreground">
          <Undo2 className="h-4 w-4" />
        </button>
        <button type="button" className="p-1 text-muted-foreground">
          <Redo2 className="h-4 w-4" />
        </button>
        <span className="text-xs text-muted-foreground ml-2">Normal text</span>
        <span className="text-xs text-muted-foreground">▾</span>
        <div className="w-px h-4 bg-border mx-1" />
        <button type="button" className="p-1 text-muted-foreground">
          <List className="h-4 w-4" />
        </button>
        <span className="text-xs text-muted-foreground">▾</span>
        <div className="w-px h-4 bg-border mx-1" />
        <button type="button" className="p-1 text-muted-foreground font-bold text-sm">B</button>
        <button type="button" className="p-1 text-muted-foreground italic text-sm">I</button>
        <button type="button" className="p-1 text-muted-foreground underline text-sm">U</button>
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={6}
        className="w-full px-3 py-2 text-sm focus:outline-none resize-none bg-background"
      />
    </div>
  );
}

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
  const [showWarningDialog, setShowWarningDialog] = useState(false);
  const [warningMessage, setWarningMessage] = useState("");
  const [examCompleted, setExamCompleted] = useState(false);
  const [timedOut, setTimedOut] = useState(false);

  // Get all questions from all question sets
  const allQuestions: Question[] =
    examData?.examDetails.questionSets.flatMap((qs) => qs.questions) || [];
  const currentQuestion = allQuestions[currentQuestionIndex];

  const behaviorState = useBehaviorTracking({
    enabled: !!examData && !isSubmitting && !examCompleted && !timedOut,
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

  // Handle time up — closure captures current state
  const handleTimeUp = useCallback(async () => {
    if (!examData || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await apiPost<CandidateExam>(
        `/api/candidate/exams/${candidateExamId}/submit`,
        {
          answers,
          tabSwitchCount: behaviorState.tabSwitchCount,
          fullscreenExitCount: behaviorState.fullscreenExitCount,
        }
      );

      if (document.fullscreenElement) {
        await document.exitFullscreen();
      }

      setTimedOut(true);
    } catch (error) {
      console.error(
        "[Akij iBos] Auto-submit failed:",
        getApiErrorMessage(error, "Unknown submit error")
      );
      setIsSubmitting(false);
    }
  }, [answers, candidateExamId, examData, isSubmitting, behaviorState.tabSwitchCount, behaviorState.fullscreenExitCount]);

  const timer = useExamTimer({
    durationMinutes: examData?.examDetails.duration || 60,
    startedAt: examData?.candidateExam.startedAt,
    onTimeUp: handleTimeUp,
  });

  // Fetch exam data and start exam
  useEffect(() => {
    async function initExam() {
      try {
        const startedExam = await apiPost<CandidateExam>(
          `/api/candidate/exams/${candidateExamId}/start`
        );
        const examDetails = await apiGet<Exam>(
          `/api/exams/${startedExam.examId}`
        );

        setExamData({ candidateExam: startedExam, examDetails });

        if (startedExam.answers) {
          setAnswers(startedExam.answers);
        }

        try {
          await document.documentElement.requestFullscreen();
        } catch {
          // Fullscreen not supported or denied
        }
      } catch (error) {
        console.error(
          "[Akij iBos] Failed to initialize exam:",
          getApiErrorMessage(error, "Unknown initialization error")
        );
        router.push("/candidate/dashboard");
      } finally {
        setIsLoading(false);
      }
    }

    initExam();
  }, [candidateExamId, router]);

  // Closure: captures answer state to update
  const handleAnswerChange = useCallback(function changeAnswer(
    questionId: string,
    value: AnswerType
  ) {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  }, []);

  const handleCheckboxChange = useCallback(function toggleCheckbox(
    questionId: string,
    option: string,
    checked: boolean
  ) {
    setAnswers((prev) => {
      const current = (prev[questionId] as string[]) || [];
      return {
        ...prev,
        [questionId]: checked
          ? [...current, option]
          : current.filter((o) => o !== option),
      };
    });
  }, []);

  // "Save & Continue" — save current answer and advance to next
  const handleSaveAndContinue = useCallback(
    async function saveAndNext() {
      if (!examData) return;

      if (currentQuestionIndex < allQuestions.length - 1) {
        setCurrentQuestionIndex((prev) => prev + 1);
      } else {
        // Last question — submit exam
        setIsSubmitting(true);
        try {
          await apiPost<CandidateExam>(
            `/api/candidate/exams/${candidateExamId}/submit`,
            {
              answers,
              tabSwitchCount: behaviorState.tabSwitchCount,
              fullscreenExitCount: behaviorState.fullscreenExitCount,
            }
          );

          if (document.fullscreenElement) {
            await document.exitFullscreen();
          }

          setExamCompleted(true);
        } catch (error) {
          console.error(
            "[Akij iBos] Submit failed:",
            getApiErrorMessage(error, "Unknown submit error")
          );
          setIsSubmitting(false);
        }
      }
    },
    [allQuestions.length, answers, behaviorState.tabSwitchCount, behaviorState.fullscreenExitCount, candidateExamId, currentQuestionIndex, examData]
  );

  // "Skip this Question" — move to next without saving answer
  const handleSkip = useCallback(
    function skipQuestion() {
      if (currentQuestionIndex < allQuestions.length - 1) {
        setCurrentQuestionIndex((prev) => prev + 1);
      }
    },
    [allQuestions.length, currentQuestionIndex]
  );

  // Function declaration — hoisted, formats timer display
  function formatTimerDisplay(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")} left`;
  }

  // Loading state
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

  // Test Completed screen — matches figma 6.test-Completed.png
  if (examCompleted) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header navLabel="Akij Resource" />
        <main className="flex-1 px-8 md:px-16 py-12 flex items-center justify-center">
          <Card className="w-full max-w-4xl mx-auto">
            <CardContent className="py-16 flex flex-col items-center text-center">
              <BadgeCheck className="h-16 w-16 text-blue-500 mb-4" />
              <h2 className="text-2xl font-bold mb-3">Test Completed</h2>
              <p className="text-muted-foreground max-w-lg mb-6">
                Congratulations! {examData?.candidateExam.candidateId}, You have
                completed your {examData?.examDetails.title}. Thank you for
                participating.
              </p>
              <Button
                variant="outline"
                onClick={() => router.push("/candidate/dashboard")}
              >
                Back to Dashboard
              </Button>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  if (!examData || !currentQuestion) {
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header navLabel="Akij Resource" />

      <main className="flex-1 px-8 md:px-16 py-8">
        <div className="w-full max-w-3xl mx-auto space-y-6">
          {/* Top card: Question counter + Timer */}
          <Card>
            <CardContent className="p-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold">
                Question ({currentQuestionIndex + 1}/{allQuestions.length})
              </h2>
              <div className="bg-muted rounded-lg px-6 py-2 text-lg font-semibold">
                {formatTimerDisplay(timer.timeRemaining)}
              </div>
            </CardContent>
          </Card>

          {/* Question card */}
          <Card>
            <CardContent className="p-6 space-y-6">
              <h3 className="text-lg font-semibold">
                Q{currentQuestionIndex + 1}. {currentQuestion.title}
              </h3>

              {/* Radio options */}
              {currentQuestion.type === "radio" &&
                currentQuestion.options && (
                  <div className="space-y-3">
                    {currentQuestion.options.map(function renderRadioOption(
                      option,
                      index
                    ) {
                      const isSelected =
                        (answers[currentQuestion.id] as string) === option;
                      return (
                        <label
                          key={index}
                          className="flex items-center gap-3 p-4 border rounded-lg cursor-pointer hover:bg-muted/30 transition-colors"
                        >
                          <input
                            type="radio"
                            name={`q-${currentQuestion.id}`}
                            checked={isSelected}
                            onChange={() =>
                              handleAnswerChange(currentQuestion.id, option)
                            }
                            className="h-5 w-5 accent-primary"
                          />
                          <span>{option}</span>
                        </label>
                      );
                    })}
                  </div>
                )}

              {/* Checkbox options */}
              {currentQuestion.type === "checkbox" &&
                currentQuestion.options && (
                  <div className="space-y-3">
                    {currentQuestion.options.map(function renderCheckboxOption(
                      option,
                      index
                    ) {
                      const selectedOptions =
                        (answers[currentQuestion.id] as string[]) || [];
                      return (
                        <div
                          key={index}
                          className="flex items-center gap-3 p-4 border rounded-lg hover:bg-muted/30 transition-colors"
                        >
                          <Checkbox
                            id={`opt-${currentQuestion.id}-${index}`}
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
                            htmlFor={`opt-${currentQuestion.id}-${index}`}
                            className="flex-1 cursor-pointer"
                          >
                            {option}
                          </Label>
                        </div>
                      );
                    })}
                  </div>
                )}

              {/* Text question — rich text area */}
              {currentQuestion.type === "text" && (
                <RichTextArea
                  value={(answers[currentQuestion.id] as string) || ""}
                  onChange={(v) => handleAnswerChange(currentQuestion.id, v)}
                  placeholder="Type questions here.."
                />
              )}

              {/* Action buttons matching figma */}
              <div className="flex items-center justify-between pt-4">
                <Button
                  variant="outline"
                  onClick={handleSkip}
                  disabled={currentQuestionIndex === allQuestions.length - 1}
                >
                  Skip this Question
                </Button>
                <Button
                  className="bg-primary hover:bg-primary/90 text-white px-8"
                  onClick={handleSaveAndContinue}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Spinner className="mr-2" />
                      Submitting...
                    </>
                  ) : currentQuestionIndex === allQuestions.length - 1 ? (
                    "Submit Exam"
                  ) : (
                    "Save & Continue"
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />

      {/* Timeout Dialog — matches figma 7.timeout.png */}
      <AlertDialog open={timedOut}>
        <AlertDialogContent className="text-center">
          <AlertDialogHeader className="items-center">
            <div className="relative mb-2">
              <Clock className="h-12 w-12 text-primary" />
              <XCircle className="h-6 w-6 text-destructive absolute -bottom-1 -right-1" />
            </div>
            <AlertDialogTitle className="text-xl">Timeout!</AlertDialogTitle>
            <AlertDialogDescription>
              Dear candidate, Your exam time has been finished. Thank you for
              participating.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="justify-center sm:justify-center">
            <AlertDialogAction
              className="bg-background text-foreground border border-input hover:bg-accent"
              onClick={() => router.push("/candidate/dashboard")}
            >
              Back to Dashboard
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Behavior Warning Dialog */}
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
