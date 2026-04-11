"use client";

import Link from "next/link";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Exam } from "@/lib/types";

interface ExamCardProps {
  exam: Exam;
}

export function ExamCard({ exam }: ExamCardProps) {
  // Function declaration — hoisted within this component scope
  function formatMetric(value: number | undefined) {
    if (value === undefined || value === 0) return "Not Set";
    return value.toLocaleString();
  }

  return (
    <Card className="bg-card hover:shadow-md transition-shadow">
      <CardContent className="p-5 space-y-4">
        {/* Title */}
        <h3 className="font-semibold text-base leading-snug line-clamp-2">
          {exam.title}
        </h3>

        {/* Metrics row */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Image
              src="/logo-and-icons/candidates-icon.png"
              alt="Candidates"
              width={18}
              height={18}
              className="shrink-0"
            />
            <span>
              Candidates:{" "}
              <span className="font-medium text-foreground">
                {formatMetric(exam.totalCandidates)}
              </span>
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Image
              src="/logo-and-icons/question-set-icon.png"
              alt="Question Set"
              width={18}
              height={18}
              className="shrink-0"
            />
            <span>
              Question Set:{" "}
              <span className="font-medium text-foreground">
                {formatMetric(exam.questionSets.length)}
              </span>
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Image
              src="/logo-and-icons/exam-slot-icon.png"
              alt="Exam Slots"
              width={18}
              height={18}
              className="shrink-0"
            />
            <span>
              Exam Slots:{" "}
              <span className="font-medium text-foreground">
                {formatMetric(exam.totalSlots)}
              </span>
            </span>
          </div>
        </div>

        {/* View Candidates button */}
        <Link href={`/employer/exams/${exam.id}/candidates`}>
          <Button
            variant="outline"
            size="sm"
            className="text-primary border-primary hover:bg-primary/5"
          >
            View Candidates
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
