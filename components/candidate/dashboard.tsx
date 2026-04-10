"use client";

import { useEffect, useState } from "react";
import { CandidateExamCard } from "./exam-card";
import { useAuthStore } from "@/lib/store";
import { Spinner } from "@/components/ui/spinner";
import { Empty } from "@/components/ui/empty";
import { FileQuestion } from "lucide-react";
import type { CandidateExam, Exam } from "@/lib/types";

type CandidateExamWithDetails = CandidateExam & { examDetails: Exam };

export function CandidateDashboard() {
  const { user } = useAuthStore();
  const [exams, setExams] = useState<CandidateExamWithDetails[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchExams() {
      if (!user) return;

      try {
        const response = await fetch(
          `/api/candidate/exams?candidateId=${user.id}`
        );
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
  }, [user]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex flex-col items-center gap-4">
          <Spinner className="h-8 w-8" />
          <p className="text-muted-foreground">Loading your exams...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <p className="text-destructive">{error}</p>
        </div>
      </div>
    );
  }

  const pendingExams = exams.filter((e) => e.status !== "completed");
  const completedExams = exams.filter((e) => e.status === "completed");

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">My Assessments</h1>
        <p className="text-muted-foreground">
          View and take your assigned assessments
        </p>
      </div>

      {exams.length === 0 ? (
        <Empty>
          <Empty.Icon>
            <FileQuestion className="h-10 w-10" />
          </Empty.Icon>
          <Empty.Title>No assessments assigned</Empty.Title>
          <Empty.Description>
            You don&apos;t have any assessments assigned to you yet.
          </Empty.Description>
        </Empty>
      ) : (
        <>
          {pendingExams.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">
                Pending Assessments ({pendingExams.length})
              </h2>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {pendingExams.map((exam) => (
                  <CandidateExamCard key={exam.id} candidateExam={exam} />
                ))}
              </div>
            </div>
          )}

          {completedExams.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">
                Completed Assessments ({completedExams.length})
              </h2>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {completedExams.map((exam) => (
                  <CandidateExamCard key={exam.id} candidateExam={exam} />
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
