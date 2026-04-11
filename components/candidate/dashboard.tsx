"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import { CandidateExamCard } from "./exam-card";
import { useAuthStore } from "@/lib/store";
import { Spinner } from "@/components/ui/spinner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import { apiGet, getApiErrorMessage } from "@/lib/api-client";
import type { CandidateExamWithDetails } from "@/lib/types";

export function CandidateDashboard() {
  const { user } = useAuthStore();
  const [exams, setExams] = useState<CandidateExamWithDetails[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(8);

  useEffect(() => {
    async function fetchExams() {
      if (!user) return;

      try {
        const candidateExams = await apiGet<CandidateExamWithDetails[]>(
          `/api/candidate/exams?candidateId=${user.id}`
        );
        setExams(candidateExams);
      } catch (err) {
        setError(getApiErrorMessage(err, "An unexpected error occurred"));
      } finally {
        setIsLoading(false);
      }
    }

    fetchExams();
  }, [user]);

  // Closure: filteredExams captures searchQuery from enclosing scope
  const filteredExams = useMemo(
    function filterBySearch() {
      if (!searchQuery.trim()) return exams;
      const query = searchQuery.toLowerCase();
      return exams.filter(function matchTitle(exam) {
        return exam.examDetails.title.toLowerCase().includes(query);
      });
    },
    [exams, searchQuery]
  );

  const totalPages = Math.max(1, Math.ceil(filteredExams.length / perPage));

  const paginatedExams = useMemo(
    function paginate() {
      const start = (currentPage - 1) * perPage;
      return filteredExams.slice(start, start + perPage);
    },
    [filteredExams, currentPage, perPage]
  );

  // Reset page when search or perPage changes
  const handleSearchChange = useCallback(function onSearch(value: string) {
    setSearchQuery(value);
    setCurrentPage(1);
  }, []);

  const handlePerPageChange = useCallback(function onPerPageChange(value: string) {
    setPerPage(Number(value));
    setCurrentPage(1);
  }, []);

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

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6">
      {/* Header row: title + search */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Online Tests</h1>
        <div className="relative w-full sm:w-80">
          <Input
            placeholder="Search by exam title"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pr-10"
          />
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary" />
        </div>
      </div>

      {/* Exam cards grid */}
      {paginatedExams.length === 0 ? (
        <div className="flex items-center justify-center py-20">
          <p className="text-muted-foreground">No Online Test Available</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {paginatedExams.map(function renderCard(exam) {
            return <CandidateExamCard key={exam.id} candidateExam={exam} />;
          })}
        </div>
      )}

      {/* Pagination */}
      {filteredExams.length > 0 && (
        <div className="flex items-center justify-between pt-4">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm font-medium min-w-8 text-center">
              {currentPage}
            </span>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">
              Online Test Per Page
            </span>
            <Select value={String(perPage)} onValueChange={handlePerPageChange}>
              <SelectTrigger className="w-16 h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="4">4</SelectItem>
                <SelectItem value="8">8</SelectItem>
                <SelectItem value="12">12</SelectItem>
                <SelectItem value="16">16</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      )}
    </div>
  );
}
