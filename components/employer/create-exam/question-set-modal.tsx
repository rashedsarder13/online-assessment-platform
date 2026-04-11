"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Trash2, Undo2, Redo2, List } from "lucide-react";
import { useExamFormStore } from "@/lib/store";
import type { QuestionSet, Question, QuestionType } from "@/lib/types";

/* ------------------------------------------------------------------ */
/*  Decorative rich-text toolbar + textarea (matches figma appearance) */
/* ------------------------------------------------------------------ */
function RichTextArea({
  value,
  onChange,
  placeholder,
  rows = 3,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <div className="border rounded-lg overflow-hidden">
      <div className="flex items-center gap-1 px-3 py-2 border-b bg-muted/30">
        <button type="button" className="p-1 text-muted-foreground hover:text-foreground">
          <Undo2 className="h-4 w-4" />
        </button>
        <button type="button" className="p-1 text-muted-foreground hover:text-foreground">
          <Redo2 className="h-4 w-4" />
        </button>
        <span className="text-xs text-muted-foreground ml-2">Normal text</span>
        <span className="text-xs text-muted-foreground">▾</span>
        <div className="w-px h-4 bg-border mx-1" />
        <button type="button" className="p-1 text-muted-foreground hover:text-foreground">
          <List className="h-4 w-4" />
        </button>
        <span className="text-xs text-muted-foreground">▾</span>
        <div className="w-px h-4 bg-border mx-1" />
        <button type="button" className="p-1 text-muted-foreground hover:text-foreground font-bold text-sm">
          B
        </button>
        <button type="button" className="p-1 text-muted-foreground hover:text-foreground italic text-sm">
          I
        </button>
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        className="w-full px-3 py-2 text-sm focus:outline-none resize-none bg-background"
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  QuestionSetModal – single-question-at-a-time matching figma       */
/* ------------------------------------------------------------------ */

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
  const { addQuestionSet, updateQuestionSet, formData } = useExamFormStore();

  // Block-scoped state for the single question being edited/created
  const [title, setTitle] = useState("");
  const [type, setType] = useState<QuestionType>("radio");
  const [score, setScore] = useState("1");
  const [options, setOptions] = useState<string[]>(["", "", ""]);
  const [correctAnswer, setCorrectAnswer] = useState<string | string[]>("");
  // Index-based tracking for checkbox type (avoids duplicate-value collisions)
  const [correctIndices, setCorrectIndices] = useState<number[]>([]);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Closure: questionNumber derives from current store state
  const questionNumber = editingSet
    ? formData.questionSets.findIndex((qs) => qs.id === editingSet.id) + 1
    : formData.questionSets.flatMap((qs) => qs.questions).length + 1;

  // Function declaration — hoisted, reusable within this component scope
  function resetForm() {
    setTitle("");
    setType("radio");
    setScore("1");
    setOptions(["", "", ""]);
    setCorrectAnswer("");
    setCorrectIndices([]);
    setValidationError(null);
  }

  useEffect(() => {
    if (editingSet && editingSet.questions.length > 0) {
      const q = editingSet.questions[0];
      const loadedOptions = q.options || ["", "", ""];
      setTitle(q.title);
      setType(q.type);
      setScore("1");
      setOptions(loadedOptions);
      setCorrectAnswer(q.correctAnswer || (q.type === "checkbox" ? [] : ""));
      if (q.type === "checkbox") {
        const correctArr = Array.isArray(q.correctAnswer) ? q.correctAnswer : [];
        setCorrectIndices(
          correctArr.map((ca) => loadedOptions.indexOf(ca)).filter((i) => i !== -1)
        );
      } else {
        setCorrectIndices([]);
      }
    } else {
      resetForm();
    }
    setValidationError(null);
  }, [editingSet, open]);

  // Closure: captures setType, setCorrectAnswer, options from enclosing scope
  const handleTypeChange = useCallback(
    function changeQuestionType(newType: QuestionType) {
      setType(newType);
      if (newType === "text") {
        setCorrectAnswer("");
        setCorrectIndices([]);
      } else if (newType === "checkbox") {
        setCorrectAnswer([]);
        setCorrectIndices([]);
      } else {
        setCorrectAnswer(options[0] || "");
        setCorrectIndices([]);
      }
    },
    [options]
  );

  const handleUpdateOption = useCallback(function updateSingleOption(
    index: number,
    value: string
  ) {
    setOptions((prev) => {
      const oldValue = prev[index];
      const next = [...prev];
      next[index] = value;

      // Closure: also update correctAnswer if it referenced the old value
      setCorrectAnswer((ca) => {
        if (Array.isArray(ca)) {
          return ca.map((a) => (a === oldValue ? value : a));
        }
        return ca === oldValue ? value : ca;
      });

      return next;
    });
  }, []);

  const handleAddOption = useCallback(function appendOption() {
    setOptions((prev) => [...prev, ""]);
  }, []);

  const handleRemoveOption = useCallback(function deleteOption(index: number) {
    setOptions((prev) => {
      if (prev.length <= 2) return prev;
      const removed = prev[index];
      const next = prev.filter((_, i) => i !== index);

      setCorrectAnswer((ca) => {
        if (Array.isArray(ca)) return ca.filter((a) => a !== removed);
        return ca === removed ? next[0] || "" : ca;
      });

      // Update index-based tracking: remove the deleted index, decrement higher ones
      setCorrectIndices((prev) =>
        prev
          .filter((i) => i !== index)
          .map((i) => (i > index ? i - 1 : i))
      );

      return next;
    });
  }, []);

  const handleToggleCheckboxIndex = useCallback(function toggleIndex(
    index: number,
    checked: boolean
  ) {
    setCorrectIndices((prev) =>
      checked ? [...prev, index] : prev.filter((i) => i !== index)
    );
  }, []);

  // Validation — pure function, no side effects
  function validate(): string | null {
    if (!title.trim()) return "Question title is required";
    if (type !== "text") {
      const validOptions = options.filter((o) => o.trim());
      if (validOptions.length < 2) return "At least 2 options are required";
      if (type === "radio" && (!correctAnswer || typeof correctAnswer !== "string"))
        return "Select a correct answer";
      if (
        type === "checkbox" &&
        correctIndices.length === 0
      )
        return "Select at least one correct answer";
    } else {
      if (typeof correctAnswer !== "string" || !correctAnswer.trim())
        return "Expected answer is required";
    }
    return null;
  }

  // Build a Question object from current form state
  function buildQuestion(): Question {
    return {
      id: editingSet?.questions[0]?.id || `q-${Date.now()}`,
      title: title.trim(),
      type,
      options:
        type !== "text"
          ? options.map((o) => o.trim()).filter(Boolean)
          : undefined,
      correctAnswer: type === "checkbox"
        ? correctIndices.map((i) => options[i]?.trim()).filter(Boolean)
        : Array.isArray(correctAnswer)
        ? correctAnswer.map((a) => a.trim())
        : correctAnswer.trim(),
    };
  }

  function handleSave() {
    const error = validate();
    if (error) {
      setValidationError(error);
      return;
    }

    const question = buildQuestion();
    const qs: QuestionSet = {
      id: editingSet?.id || `qs-${Date.now()}`,
      name: `Question ${questionNumber}`,
      questions: [question],
    };

    if (editingSet) {
      updateQuestionSet(editingSet.id, qs);
    } else {
      addQuestionSet(qs);
    }

    setValidationError(null);
    onOpenChange(false);
  }

  function handleSaveAndAddMore() {
    const error = validate();
    if (error) {
      setValidationError(error);
      return;
    }

    const question = buildQuestion();
    addQuestionSet({
      id: `qs-${Date.now()}`,
      name: `Question ${questionNumber}`,
      questions: [question],
    });

    setValidationError(null);
    resetForm();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full sm:max-w-4xl max-h-[85vh] overflow-y-auto p-0">
        <DialogTitle className="border-b px-6 py-4 font-bold"></DialogTitle>
        <div className="p-6 space-y-5">
          {/* Header row: Question N  |  Score  |  Type dropdown  |  Delete */}
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-full border-2 border-primary flex items-center justify-center text-sm font-medium text-primary">
                {questionNumber}
              </span>
              <span className="font-semibold">Question {questionNumber}</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Score:</span>
                <Input
                  value={score}
                  onChange={(e) => setScore(e.target.value)}
                  className="w-14 h-8 text-center text-sm"
                  type="number"
                  min="1"
                />
              </div>
              <Select
                value={type}
                onValueChange={(v: string) =>
                  handleTypeChange(v as QuestionType)
                }
              >
                <SelectTrigger className="w-full h-8">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="radio">Radio</SelectItem>
                  <SelectItem value="checkbox">Checkbox</SelectItem>
                  <SelectItem value="text">Text</SelectItem>
                </SelectContent>
              </Select>
              <button
                type="button"
                className="text-muted-foreground hover:text-destructive"
                onClick={() => onOpenChange(false)}
              >
                <Trash2 className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Question rich-text area */}
          <RichTextArea
            value={title}
            onChange={setTitle}
            placeholder="Type your question here..."
            rows={3}
          />

          {/* Options for radio / checkbox types */}
          {type !== "text" && (
            <div className="space-y-4">
              {options.map(function renderOption(option, index) {
                const letter = String.fromCharCode(65 + index);
                const isCorrect =
                  type === "checkbox"
                    ? correctIndices.includes(index)
                    : correctAnswer === option;

                return (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-7 h-7 rounded-full border flex items-center justify-center text-sm">
                          {letter}
                        </span>
                        {type === "checkbox" ? (
                          <div className="flex items-center gap-2">
                            <Checkbox
                              checked={isCorrect}
                              onCheckedChange={(checked) =>
                                handleToggleCheckboxIndex(
                                  index,
                                  checked === true
                                )
                              }
                            />
                            <Label className="text-sm">
                              Set as correct answer
                            </Label>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <input
                              type="radio"
                              name="correct-answer"
                              checked={isCorrect}
                              onChange={() => setCorrectAnswer(option)}
                              className="h-4 w-4 accent-primary"
                            />
                            <Label className="text-sm">
                              Set as correct answer
                            </Label>
                          </div>
                        )}
                      </div>
                      {options.length > 2 && (
                        <button
                          type="button"
                          className="text-muted-foreground hover:text-destructive"
                          onClick={() => handleRemoveOption(index)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                    <RichTextArea
                      value={option}
                      onChange={(v) => handleUpdateOption(index, v)}
                      placeholder={`Option ${letter}`}
                      rows={2}
                    />
                  </div>
                );
              })}

              <button
                type="button"
                onClick={handleAddOption}
                className="flex items-center gap-1 text-sm text-primary hover:text-primary/80 font-medium"
              >
                <span className="text-lg leading-none">+</span> Another options
              </button>
            </div>
          )}

          {/* Text answer area */}
          {type === "text" && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="w-7 h-7 rounded-full border flex items-center justify-center text-sm">
                  A
                </span>
                <button
                  type="button"
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <RichTextArea
                value={
                  typeof correctAnswer === "string" ? correctAnswer : ""
                }
                onChange={(v) => setCorrectAnswer(v)}
                placeholder="Type the expected answer..."
                rows={4}
              />
            </div>
          )}

          {validationError && (
            <div className="text-sm text-destructive">{validationError}</div>
          )}

          {/* Footer: Save + Save & Add More */}
          <div className="flex justify-center gap-4 pt-2">
            <Button
              variant="outline"
              className="min-w-32"
              onClick={handleSave}
            >
              Save
            </Button>
            <Button
              className="min-w-40 bg-primary hover:bg-primary/90 text-white"
              onClick={handleSaveAndAddMore}
            >
              Save & Add More
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
