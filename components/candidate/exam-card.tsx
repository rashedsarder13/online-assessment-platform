"use client";

import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, FileText, XCircle } from "lucide-react";
import type { CandidateExam, Exam } from "@/lib/types";

interface CandidateExamCardProps {
  candidateExam: CandidateExam & { examDetails: Exam };
}

// Function declaration — hoisted within module scope
function getTotalQuestions(examDetails: Exam): number {
  return examDetails.questionSets.reduce(
    function sumQuestions(acc, qs) {
      return acc + qs.questions.length;
    },
    0
  );
}

export function CandidateExamCard({ candidateExam }: CandidateExamCardProps) {
  const { examDetails, status } = candidateExam;
  const totalQuestions = getTotalQuestions(examDetails);

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-6 space-y-4">
        {/* Title */}
        <h3 className="text-lg font-bold leading-tight">
          {examDetails.title}
        </h3>

        {/* Metrics row matching figma */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Clock className="h-4 w-4" />
            <span>
              Duration: <strong className="text-foreground">{examDetails.duration} min</strong>
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <FileText className="h-4 w-4" />
            <span>
              Question: <strong className="text-foreground">{totalQuestions}</strong>
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <XCircle className="h-4 w-4" />
            <span>
              Negative Marking:{" "}
              <strong className="text-foreground">
                {examDetails.negativeMarking
                  ? `-${examDetails.negativeMarking}/wrong`
                  : "None"}
              </strong>
            </span>
          </div>
        </div>

        {/* Start / Continue button */}
        {status === "completed" ? (
          <Button variant="outline" className="text-muted-foreground" disabled>
            Exam Completed
          </Button>
        ) : (
          <Link href={`/candidate/exams/${candidateExam.id}`}>
            <Button
              variant="outline"
              className="border-primary text-primary hover:bg-primary/5"
            >
              {status === "in-progress" ? "Continue" : "Start"}
            </Button>
          </Link>
        )}
      </CardContent>
    </Card>
  );
}
