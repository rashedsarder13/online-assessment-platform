"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useExamFormStore, useExamStore, useAuthStore } from "@/lib/store";
import { QuestionSetModal } from "./question-set-modal";
import { Spinner } from "@/components/ui/spinner";
import { apiPost, getApiErrorMessage } from "@/lib/api-client";
import type { Question, QuestionSet } from "@/lib/types";
import { CheckCircle2 } from "lucide-react";

// Function declaration — hoisted within this module scope
function getQuestionTypeLabel(type: string) {
  const map: Record<string, string> = {
    radio: "MCQ",
    checkbox: "Checkbox",
    text: "Text",
  };
  return map[type] || type;
}

export function StepQuestionSets() {
  const router = useRouter();
  const { formData, setStep, deleteQuestionSet, resetForm } =
    useExamFormStore();
  const { addExam } = useExamStore();
  const { user } = useAuthStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSet, setEditingSet] = useState<QuestionSet | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const selectedQuestionSetCount = formData.totalQuestionSets || 1;

  // Closure: captures setEditingSet, setIsModalOpen from enclosing scope
  const handleEdit = useCallback(function openEditModal(questionSet: QuestionSet) {
    setEditingSet(questionSet);
    setIsModalOpen(true);
  }, []);

  const handleDelete = useCallback(
    function removeQuestion(id: string) {
      deleteQuestionSet(id);
    },
    [deleteQuestionSet]
  );

  const handleAddNew = useCallback(function openAddModal() {
    setEditingSet(null);
    setIsModalOpen(true);
  }, []);

  const handleSubmit = useCallback(
    async function createExam() {
      if (formData.questionSets.length === 0) {
        setError("Please add at least one question set");
        return;
      }

      setIsSubmitting(true);
      setError(null);

      try {
        const newExam = await apiPost("/api/exams", {
          ...formData,
          createdBy: user?.id,
        });

        addExam(newExam);
        resetForm();
        router.push("/employer/dashboard");
      } catch (err) {
        setError(getApiErrorMessage(err, "An unexpected error occurred"));
      } finally {
        setIsSubmitting(false);
      }
    },
    [formData, user?.id, addExam, resetForm, router]
  );

  // All questions across all question sets flattened
  const allQuestions = formData.questionSets.flatMap(function flattenSets(qs) {
    return qs.questions;
  });

  return (
    <div className="space-y-6">
      <div className="bg-card border rounded-lg px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          Total Question Sets Selected: <span className="font-semibold text-foreground">{selectedQuestionSetCount}</span>
        </p>
        <p className="text-sm text-muted-foreground">
          Added: <span className="font-semibold text-foreground">{formData.questionSets.length}</span>
        </p>
      </div>

      {/* Questions list */}
      {allQuestions.length > 0 && (
        <div className="space-y-4">
          {formData.questionSets.map(function renderSet(qs, setIndex) {
            return qs.questions.map(function renderQuestion(question, qIndex) {
              // Closure: captures qs from the outer .map callback
              const globalIndex =
                formData.questionSets
                  .slice(0, setIndex)
                  .reduce(function sumPrev(acc, s) {
                    return acc + s.questions.length;
                  }, 0) + qIndex;

              return (
                <QuestionDisplay
                  key={question.id}
                  question={question}
                  index={globalIndex}
                  onEdit={() => handleEdit(qs)}
                  onRemove={() => handleDelete(qs.id)}
                />
              );
            });
          })}
        </div>
      )}

      {/* Add Question button */}
      <Button
        onClick={handleAddNew}
        className="w-full bg-primary hover:bg-primary/90 text-white py-6 text-base"
      >
        Add Question
      </Button>

      {error && (
        <div className="text-sm text-destructive text-center">{error}</div>
      )}

      {/* Bottom actions */}
      {formData.questionSets.length > 0 && (
        <div className="flex justify-end">
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="bg-primary hover:bg-primary/90 text-white"
          >
            {isSubmitting ? (
              <>
                <Spinner className="mr-2" />
                Creating...
              </>
            ) : (
              "Create Exam"
            )}
          </Button>
        </div>
      )}

      <QuestionSetModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        editingSet={editingSet}
      />
    </div>
  );
}

/**
 * Displays a single question matching the figma design.
 * Uses closures via the event handler props.
 */
function QuestionDisplay({
  question,
  index,
  onEdit,
  onRemove,
}: {
  question: Question;
  index: number;
  onEdit: () => void;
  onRemove: () => void;
}) {
  return (
    <div className="bg-card border rounded-lg p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold">Question {index + 1}</h3>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs">
            {getQuestionTypeLabel(question.type)}
          </Badge>
          <Badge variant="outline" className="text-xs">
            1 pt
          </Badge>
        </div>
      </div>

      {/* Question title */}
      <p className="font-medium mb-3">{question.title}</p>

      {/* Options */}
      {question.type !== "text" && question.options && (
        <div className="space-y-2 mb-4">
          {question.options.map(function renderOption(option, optIndex) {
            const letter = String.fromCharCode(65 + optIndex); // A, B, C, D...
            const isCorrect = Array.isArray(question.correctAnswer)
              ? question.correctAnswer.includes(option)
              : question.correctAnswer === option;

            return (
              <div
                key={optIndex}
                className={`flex items-center justify-between px-4 py-2.5 rounded-md text-sm ${
                  isCorrect
                    ? "bg-primary/10 border border-primary/20"
                    : "bg-muted/50"
                }`}
              >
                <span>
                  {letter}. {option}
                </span>
                {isCorrect && (
                  <CheckCircle2 className="h-5 w-5 text-green-500 fill-green-500" />
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Text answer preview */}
      {question.type === "text" && question.correctAnswer && (
        <div className="bg-muted/50 rounded-md p-4 mb-4 text-sm text-muted-foreground line-clamp-4">
          {typeof question.correctAnswer === "string"
            ? question.correctAnswer
            : ""}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between pt-3 border-t">
        <button
          onClick={onEdit}
          className="text-sm text-primary hover:text-primary/80 font-medium"
        >
          Edit
        </button>
        <button
          onClick={onRemove}
          className="text-sm text-destructive hover:text-destructive/80 font-medium"
        >
          Remove From Exam
        </button>
      </div>
    </div>
  );
}
