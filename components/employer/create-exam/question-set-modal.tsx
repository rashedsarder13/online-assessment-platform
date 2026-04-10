"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  RadioGroup,
  RadioGroupItem,
} from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Trash2 } from "lucide-react";
import { useExamFormStore } from "@/lib/store";
import type { QuestionSet, Question, QuestionType } from "@/lib/types";

const questionSetSchema = z.object({
  name: z.string().min(1, "Name is required"),
});

const questionSchema = z
  .object({
    id: z.string(),
    title: z.string().trim().min(1, "Every question needs a title"),
    type: z.enum(["checkbox", "radio", "text"]),
    options: z.array(z.string().trim().min(1, "Options cannot be empty")).optional(),
    correctAnswer: z.union([z.string(), z.array(z.string())]).optional(),
  })
  .superRefine((question, context) => {
    if (question.type === "text") {
      if (
        typeof question.correctAnswer !== "string" ||
        question.correctAnswer.trim().length === 0
      ) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Text questions need an expected answer",
        });
      }
      return;
    }

    if (!question.options || question.options.length < 2) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Choice questions need at least two options",
      });
      return;
    }

    if (question.type === "radio") {
      if (
        typeof question.correctAnswer !== "string" ||
        !question.options.includes(question.correctAnswer)
      ) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Single-choice questions need one valid correct option",
        });
      }
      return;
    }

    if (
      !Array.isArray(question.correctAnswer) ||
      question.correctAnswer.length === 0 ||
      question.correctAnswer.some((answer) => !question.options?.includes(answer))
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Multiple-choice questions need at least one valid correct option",
      });
    }
  });

const questionSetPayloadSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  questions: z.array(questionSchema).min(1, "Add at least one question to the set"),
});

type QuestionSetFormValues = z.infer<typeof questionSetSchema>;

interface QuestionSetModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingSet: QuestionSet | null;
}

export function QuestionSetModal({
  open,
  onOpenChange,
  editingSet,
}: QuestionSetModalProps) {
  const { addQuestionSet, updateQuestionSet } = useExamFormStore();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [validationError, setValidationError] = useState<string | null>(null);

  const form = useForm<QuestionSetFormValues>({
    resolver: zodResolver(questionSetSchema),
    defaultValues: {
      name: "",
    },
  });

  useEffect(() => {
    if (editingSet) {
      form.reset({ name: editingSet.name });
      setQuestions(editingSet.questions);
    } else {
      form.reset({ name: "" });
      setQuestions([]);
    }
    setValidationError(null);
  }, [editingSet, form, open]);

  const addQuestion = () => {
    const newQuestion: Question = {
      id: `q-${Date.now()}`,
      title: "",
      type: "radio",
      options: ["Option 1", "Option 2"],
      correctAnswer: "Option 1",
    };
    setQuestions([...questions, newQuestion]);
  };

  const updateQuestion = (id: string, updates: Partial<Question>) => {
    setQuestions(
      questions.map((q) => (q.id === id ? { ...q, ...updates } : q))
    );
  };

  const removeQuestion = (id: string) => {
    setQuestions(questions.filter((q) => q.id !== id));
  };

  const updateOption = (questionId: string, optionIndex: number, value: string) => {
    setQuestions(
      questions.map((q) => {
        if (q.id === questionId && q.options) {
          const currentOption = q.options[optionIndex];
          const newOptions = [...q.options];
          newOptions[optionIndex] = value;

          if (q.type === "checkbox" && Array.isArray(q.correctAnswer)) {
            return {
              ...q,
              options: newOptions,
              correctAnswer: q.correctAnswer.map((answer) =>
                answer === currentOption ? value : answer
              ),
            };
          }

          if (q.correctAnswer === currentOption) {
            return { ...q, options: newOptions, correctAnswer: value };
          }

          return { ...q, options: newOptions };
        }
        return q;
      })
    );
  };

  const addOption = (questionId: string) => {
    setQuestions(
      questions.map((q) => {
        if (q.id === questionId && q.options) {
          return { ...q, options: [...q.options, `Option ${q.options.length + 1}`] };
        }
        return q;
      })
    );
  };

  const removeOption = (questionId: string, optionIndex: number) => {
    setQuestions(
      questions.map((q) => {
        if (q.id === questionId && q.options && q.options.length > 2) {
          const removedOption = q.options[optionIndex];
          const newOptions = q.options.filter((_, i) => i !== optionIndex);

          if (q.type === "checkbox" && Array.isArray(q.correctAnswer)) {
            return {
              ...q,
              options: newOptions,
              correctAnswer: q.correctAnswer.filter(
                (answer) => answer !== removedOption
              ),
            };
          }

          return {
            ...q,
            options: newOptions,
            correctAnswer:
              q.correctAnswer === removedOption ? newOptions[0] : q.correctAnswer,
          };
        }
        return q;
      })
    );
  };

  const toggleCheckboxCorrectAnswer = (
    questionId: string,
    option: string,
    checked: boolean
  ) => {
    setQuestions(
      questions.map((q) => {
        if (q.id !== questionId) {
          return q;
        }

        const currentAnswers = Array.isArray(q.correctAnswer)
          ? q.correctAnswer
          : [];

        return {
          ...q,
          correctAnswer: checked
            ? [...currentAnswers, option]
            : currentAnswers.filter((answer) => answer !== option),
        };
      })
    );
  };

  const normalizeQuestion = (question: Question): Question => ({
    ...question,
    title: question.title.trim(),
    options: question.options?.map((option) => option.trim()),
    correctAnswer: Array.isArray(question.correctAnswer)
      ? question.correctAnswer.map((answer) => answer.trim())
      : typeof question.correctAnswer === "string"
      ? question.correctAnswer.trim()
      : question.correctAnswer,
  });

  function onSubmit(data: QuestionSetFormValues) {
    const normalizedQuestions = questions.map(normalizeQuestion);
    const validation = questionSetPayloadSchema.safeParse({
      name: data.name,
      questions: normalizedQuestions,
    });

    if (!validation.success) {
      setValidationError(validation.error.issues[0]?.message || "Question set is invalid");
      return;
    }

    const questionSet: QuestionSet = {
      id: editingSet?.id || `qs-${Date.now()}`,
      name: data.name.trim(),
      questions: normalizedQuestions,
    };

    if (editingSet) {
      updateQuestionSet(editingSet.id, questionSet);
    } else {
      addQuestionSet(questionSet);
    }

    setValidationError(null);
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {editingSet ? "Edit Question Set" : "Add Question Set"}
          </DialogTitle>
          <DialogDescription>
            Create a set of questions for your exam
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Set Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., JavaScript Basics" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-medium">Questions</h4>
                <Button type="button" variant="outline" size="sm" onClick={addQuestion}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Question
                </Button>
              </div>

              {questions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground text-sm">
                  No questions added yet. Click {"\"Add Question\""} to start.
                </div>
              ) : (
                <div className="space-y-4">
                  {questions.map((question, index) => (
                    <Card key={question.id}>
                      <CardContent className="pt-4 space-y-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 space-y-4">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium text-muted-foreground">
                                Q{index + 1}
                              </span>
                              <Input
                                placeholder="Question title"
                                value={question.title}
                                onChange={(e) =>
                                  updateQuestion(question.id, {
                                    title: e.target.value,
                                  })
                                }
                                className="flex-1"
                              />
                            </div>

                            <Select
                              value={question.type}
                              onValueChange={(value: QuestionType) =>
                                updateQuestion(question.id, {
                                  type: value,
                                  options:
                                    value === "text"
                                      ? undefined
                                      : question.options || ["Option 1", "Option 2"],
                                  correctAnswer:
                                    value === "checkbox"
                                      ? []
                                      : value === "text"
                                      ? ""
                                      : question.options?.[0] || "Option 1",
                                })
                              }
                            >
                              <SelectTrigger className="w-48">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="radio">Radio (Single)</SelectItem>
                                <SelectItem value="checkbox">Checkbox (Multiple)</SelectItem>
                                <SelectItem value="text">Text Answer</SelectItem>
                              </SelectContent>
                            </Select>

                            {question.type !== "text" && question.options && (
                              <div className="space-y-2">
                                {question.options.map((option, optIndex) => (
                                  <div
                                    key={optIndex}
                                    className="flex items-center gap-2"
                                  >
                                    <Input
                                      value={option}
                                      onChange={(e) =>
                                        updateOption(
                                          question.id,
                                          optIndex,
                                          e.target.value
                                        )
                                      }
                                      placeholder={`Option ${optIndex + 1}`}
                                      className="flex-1"
                                    />
                                    {question.options!.length > 2 && (
                                      <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        onClick={() =>
                                          removeOption(question.id, optIndex)
                                        }
                                      >
                                        <Trash2 className="h-4 w-4 text-destructive" />
                                      </Button>
                                    )}
                                  </div>
                                ))}
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => addOption(question.id)}
                                >
                                  <Plus className="h-4 w-4 mr-2" />
                                  Add Option
                                </Button>

                                <div className="rounded-md border bg-muted/30 p-3 space-y-3">
                                  <p className="text-sm font-medium">Answer Key</p>

                                  {question.type === "radio" ? (
                                    <RadioGroup
                                      value={
                                        typeof question.correctAnswer === "string"
                                          ? question.correctAnswer
                                          : ""
                                      }
                                      onValueChange={(value) =>
                                        updateQuestion(question.id, {
                                          correctAnswer: value,
                                        })
                                      }
                                    >
                                      {question.options.map((option, optIndex) => {
                                        const optionId = `${question.id}-correct-${optIndex}`;
                                        return (
                                          <div
                                            key={optionId}
                                            className="flex items-center gap-2"
                                          >
                                            <RadioGroupItem value={option} id={optionId} />
                                            <Label htmlFor={optionId}>{option || `Option ${optIndex + 1}`}</Label>
                                          </div>
                                        );
                                      })}
                                    </RadioGroup>
                                  ) : (
                                    <div className="space-y-2">
                                      {question.options.map((option, optIndex) => {
                                        const optionId = `${question.id}-checkbox-${optIndex}`;
                                        const selectedAnswers = Array.isArray(question.correctAnswer)
                                          ? question.correctAnswer
                                          : [];

                                        return (
                                          <div
                                            key={optionId}
                                            className="flex items-center gap-2"
                                          >
                                            <Checkbox
                                              id={optionId}
                                              checked={selectedAnswers.includes(option)}
                                              onCheckedChange={(checked) =>
                                                toggleCheckboxCorrectAnswer(
                                                  question.id,
                                                  option,
                                                  checked === true
                                                )
                                              }
                                            />
                                            <Label htmlFor={optionId}>
                                              {option || `Option ${optIndex + 1}`}
                                            </Label>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}

                            {question.type === "text" && (
                              <div className="space-y-2">
                                <Label>Expected Answer</Label>
                                <Input
                                  placeholder="Enter the expected answer"
                                  value={
                                    typeof question.correctAnswer === "string"
                                      ? question.correctAnswer
                                      : ""
                                  }
                                  onChange={(event) =>
                                    updateQuestion(question.id, {
                                      correctAnswer: event.target.value,
                                    })
                                  }
                                />
                              </div>
                            )}
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeQuestion(question.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            {validationError && (
              <div className="text-sm text-destructive">{validationError}</div>
            )}

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setValidationError(null);
                  onOpenChange(false);
                }}
              >
                Cancel
              </Button>
              <Button type="submit">
                {editingSet ? "Update" : "Add"} Question Set
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
