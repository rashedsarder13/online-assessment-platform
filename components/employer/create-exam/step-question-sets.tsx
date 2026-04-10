"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, ArrowLeft } from "lucide-react";
import { useExamFormStore, useExamStore, useAuthStore } from "@/lib/store";
import { QuestionSetModal } from "./question-set-modal";
import { Empty } from "@/components/ui/empty";
import { Spinner } from "@/components/ui/spinner";
import type { QuestionSet } from "@/lib/types";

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

  const handleEdit = (questionSet: QuestionSet) => {
    setEditingSet(questionSet);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    deleteQuestionSet(id);
  };

  const handleAddNew = () => {
    setEditingSet(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async () => {
    if (formData.questionSets.length === 0) {
      setError("Please add at least one question set");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/exams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          createdBy: user?.id,
        }),
      });

      const result = await response.json();

      if (result.success) {
        addExam(result.data);
        resetForm();
        router.push("/employer/dashboard");
      } else {
        setError(result.error || "Failed to create exam");
      }
    } catch {
      setError("An unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium">Question Sets</h3>
          <p className="text-sm text-muted-foreground">
            Add question sets to your exam
          </p>
        </div>
        <Button onClick={handleAddNew}>
          <Plus className="h-4 w-4 mr-2" />
          Add Question Set
        </Button>
      </div>

      {formData.questionSets.length === 0 ? (
        <Empty>
          <Empty.Title>No question sets</Empty.Title>
          <Empty.Description>
            Add question sets to create your exam.
          </Empty.Description>
          <Empty.Actions>
            <Button onClick={handleAddNew}>
              <Plus className="h-4 w-4 mr-2" />
              Add Question Set
            </Button>
          </Empty.Actions>
        </Empty>
      ) : (
        <div className="space-y-4">
          {formData.questionSets.map((qs) => (
            <Card key={qs.id}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{qs.name}</CardTitle>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(qs)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(qs.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Badge variant="outline">{qs.questions.length} Questions</Badge>
                  <span>|</span>
                  <span>
                    Types:{" "}
                    {[
                      ...new Set(qs.questions.map((q) => q.type)),
                    ].join(", ")}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {error && (
        <div className="text-sm text-destructive text-center">{error}</div>
      )}

      <div className="flex justify-between">
        <Button variant="outline" onClick={() => setStep(1)}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <Button onClick={handleSubmit} disabled={isSubmitting}>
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

      <QuestionSetModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        editingSet={editingSet}
      />
    </div>
  );
}
