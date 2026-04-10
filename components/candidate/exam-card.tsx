"use client";

import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, FileQuestion, AlertTriangle, CheckCircle } from "lucide-react";
import type { CandidateExam, Exam } from "@/lib/types";

interface CandidateExamCardProps {
  candidateExam: CandidateExam & { examDetails: Exam };
}

export function CandidateExamCard({ candidateExam }: CandidateExamCardProps) {
  const { examDetails, status } = candidateExam;

  const totalQuestions = examDetails.questionSets.reduce(
    (acc, qs) => acc + qs.questions.length,
    0
  );

  const getStatusBadge = () => {
    switch (status) {
      case "completed":
        return (
          <Badge variant="default" className="bg-green-600">
            <CheckCircle className="h-3 w-3 mr-1" />
            Completed
          </Badge>
        );
      case "in-progress":
        return (
          <Badge variant="secondary">
            In Progress
          </Badge>
        );
      default:
        return <Badge variant="outline">Not Started</Badge>;
    }
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg">{examDetails.title}</CardTitle>
            <CardDescription className="mt-1">
              {new Date(examDetails.startTime).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </CardDescription>
          </div>
          {getStatusBadge()}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="h-4 w-4" />
            <span>{examDetails.duration} minutes</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <FileQuestion className="h-4 w-4" />
            <span>{totalQuestions} Questions</span>
          </div>
        </div>

        {examDetails.negativeMarking && (
          <div className="flex items-center gap-2 text-sm text-destructive">
            <AlertTriangle className="h-4 w-4" />
            <span>Negative Marking Enabled</span>
          </div>
        )}

        {status === "completed" && candidateExam.maxScore ? (
          <div className="rounded-lg border bg-muted/40 px-3 py-2 text-sm">
            Score: {candidateExam.score}/{candidateExam.maxScore} ({candidateExam.percentage}%)
          </div>
        ) : null}

        {status === "completed" ? (
          <Button variant="outline" className="w-full" disabled>
            Exam Completed
          </Button>
        ) : (
          <Link href={`/candidate/exams/${candidateExam.id}`}>
            <Button className="w-full">
              {status === "in-progress" ? "Continue" : "Start"} Exam
            </Button>
          </Link>
        )}
      </CardContent>
    </Card>
  );
}
