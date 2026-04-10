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
import { Users, FileQuestion, Calendar, Clock } from "lucide-react";
import type { Exam } from "@/lib/types";

interface ExamCardProps {
  exam: Exam;
}

export function ExamCard({ exam }: ExamCardProps) {
  const totalQuestions = exam.questionSets.reduce(
    (acc, qs) => acc + qs.questions.length,
    0
  );

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg">{exam.title}</CardTitle>
            <CardDescription className="mt-1">
              {formatDate(exam.startTime)} - {formatDate(exam.endTime)}
            </CardDescription>
          </div>
          <Badge variant={exam.negativeMarking ? "destructive" : "secondary"}>
            {exam.negativeMarking ? "Negative Marking" : "No Negative Marking"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Users className="h-4 w-4" />
            <span>{exam.totalCandidates} Candidates</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <FileQuestion className="h-4 w-4" />
            <span>{exam.questionSets.length} Question Sets</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>{exam.totalSlots} Slots</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="h-4 w-4" />
            <span>{exam.duration} minutes</span>
          </div>
        </div>
        <div className="text-xs text-muted-foreground">
          Total Questions: {totalQuestions}
        </div>
        <Link href={`/employer/exams/${exam.id}/candidates`}>
          <Button variant="outline" className="w-full">
            View Candidates
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
