"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ExamCard } from "./exam-card";
import { useExamStore } from "@/lib/store";
import { Plus, FileQuestion } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { Empty } from "@/components/ui/empty";
import type { Exam } from "@/lib/types";

export function EmployerDashboard() {
  const { exams, setExams } = useExamStore();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchExams() {
      try {
        const response = await fetch("/api/exams");
        const result = await response.json();

        if (result.success) {
          setExams(result.data);
        } else {
          setError(result.error || "Failed to fetch exams");
        }
      } catch {
        setError("An unexpected error occurred");
      } finally {
        setIsLoading(false);
      }
    }

    fetchExams();
  }, [setExams]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex flex-col items-center gap-4">
          <Spinner className="h-8 w-8" />
          <p className="text-muted-foreground">Loading exams...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <p className="text-destructive">{error}</p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => window.location.reload()}
          >
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Online Tests</h1>
          <p className="text-muted-foreground">
            Manage your assessment tests and view candidates
          </p>
        </div>
        <Link href="/employer/exams/create">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Create New Test
          </Button>
        </Link>
      </div>

      {exams.length === 0 ? (
        <Empty>
          <Empty.Icon>
            <FileQuestion className="h-10 w-10" />
          </Empty.Icon>
          <Empty.Title>No exams yet</Empty.Title>
          <Empty.Description>
            Create your first online assessment to get started.
          </Empty.Description>
          <Empty.Actions>
            <Link href="/employer/exams/create">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create New Test
              </Button>
            </Link>
          </Empty.Actions>
        </Empty>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {exams.map((exam: Exam) => (
            <ExamCard key={exam.id} exam={exam} />
          ))}
        </div>
      )}
    </div>
  );
}
