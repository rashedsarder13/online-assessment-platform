"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ArrowLeft, AlertTriangle, Monitor, Users } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { Empty } from "@/components/ui/empty";
import { apiGet, getApiErrorMessage } from "@/lib/api-client";
import type { CandidateExamCandidateSummary, Exam } from "@/lib/types";

interface CandidatesListProps {
  examId: string;
}

export function CandidatesList({ examId }: CandidatesListProps) {
  const [candidates, setCandidates] = useState<CandidateExamCandidateSummary[]>([]);
  const [exam, setExam] = useState<Exam | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchCandidates() {
      try {
        const [candidateList, examDetails] = await Promise.all([
          apiGet<CandidateExamCandidateSummary[]>(`/api/exams/${examId}/candidates`),
          apiGet<Exam>(`/api/exams/${examId}`),
        ]);

        setCandidates(candidateList);
        setExam(examDetails);
      } catch (error) {
        setError(getApiErrorMessage(error, "An unexpected error occurred"));
      } finally {
        setIsLoading(false);
      }
    }

    fetchCandidates();
  }, [examId]);

  const getStatusBadge = (status: CandidateExamCandidateSummary["status"]) => {
    switch (status) {
      case "completed":
        return <Badge variant="default">Completed</Badge>;
      case "in-progress":
        return <Badge variant="secondary">In Progress</Badge>;
      default:
        return <Badge variant="outline">Pending</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex flex-col items-center gap-4">
          <Spinner className="h-8 w-8" />
          <p className="text-muted-foreground">Loading candidates...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <p className="text-destructive">{error}</p>
          <Link href="/employer/dashboard">
            <Button variant="outline" className="mt-4">
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/employer/dashboard">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">{exam?.title || "Exam"}</h1>
          <p className="text-muted-foreground">View candidates and their progress</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Candidates</CardDescription>
            <CardTitle className="text-3xl">{candidates.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Completed</CardDescription>
            <CardTitle className="text-3xl">
              {candidates.filter((c) => c.status === "completed").length}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>In Progress</CardDescription>
            <CardTitle className="text-3xl">
              {candidates.filter((c) => c.status === "in-progress").length}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Candidates
          </CardTitle>
        </CardHeader>
        <CardContent>
          {candidates.length === 0 ? (
            <Empty>
              <Empty.Title>No candidates assigned</Empty.Title>
              <Empty.Description>
                No candidates have been assigned to this exam yet.
              </Empty.Description>
            </Empty>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>
                    <div className="flex items-center gap-1">
                      <Monitor className="h-4 w-4" />
                      Tab Switches
                    </div>
                  </TableHead>
                  <TableHead>
                    <div className="flex items-center gap-1">
                      <AlertTriangle className="h-4 w-4" />
                      Fullscreen Exits
                    </div>
                  </TableHead>
                  <TableHead>Score</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {candidates.map((candidate) => (
                  <TableRow key={candidate.id}>
                    <TableCell className="font-medium">
                      {candidate.name}
                    </TableCell>
                    <TableCell>{candidate.email}</TableCell>
                    <TableCell>{getStatusBadge(candidate.status)}</TableCell>
                    <TableCell>
                      <span
                        className={
                          candidate.tabSwitchCount > 0
                            ? "text-destructive font-medium"
                            : ""
                        }
                      >
                        {candidate.tabSwitchCount}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span
                        className={
                          candidate.fullscreenExitCount > 0
                            ? "text-destructive font-medium"
                            : ""
                        }
                      >
                        {candidate.fullscreenExitCount}
                      </span>
                    </TableCell>
                    <TableCell>
                      {candidate.status === "completed" && candidate.maxScore ? (
                        <span className="font-medium">
                          {candidate.score}/{candidate.maxScore} ({candidate.percentage}%)
                        </span>
                      ) : (
                        <span className="text-muted-foreground">Pending</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
