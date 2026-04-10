"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  }, [editingSet, form, open]);

  const addQuestion = () => {
    const newQuestion: Question = {
      id: `q-${Date.now()}`,
      title: "",
      type: "radio",
      options: ["Option 1", "Option 2"],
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
          const newOptions = [...q.options];
          newOptions[optionIndex] = value;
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
          const newOptions = q.options.filter((_, i) => i !== optionIndex);
          return { ...q, options: newOptions };
        }
        return q;
      })
    );
  };

  function onSubmit(data: QuestionSetFormValues) {
    const questionSet: QuestionSet = {
      id: editingSet?.id || `qs-${Date.now()}`,
      name: data.name,
      questions: questions,
    };

    if (editingSet) {
      updateQuestionSet(editingSet.id, questionSet);
    } else {
      addQuestionSet(questionSet);
    }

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

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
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
