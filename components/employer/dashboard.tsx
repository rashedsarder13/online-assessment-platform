"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ExamCard } from "./exam-card";
import { useExamStore } from "@/lib/store";
import { Search, FileQuestion, ChevronLeft, ChevronRight } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { apiGet, getApiErrorMessage } from "@/lib/api-client";
import { Empty } from "@/components/ui/empty";
import type { Exam } from "@/lib/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Block-scoped constant — not hoisted like var
const PAGE_SIZE_OPTIONS = [4, 8, 12, 16] as const;

export function EmployerDashboard() {
  const { exams, setExams } = useExamStore();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(8);

  useEffect(() => {
    // Closure: fetchExams captures setExams from outer scope
    async function fetchExams() {
      try {
        const examList = await apiGet<Exam[]>("/api/exams");
        setExams(examList);
      } catch (err) {
        setError(getApiErrorMessage(err, "An unexpected error occurred"));
      } finally {
        setIsLoading(false);
      }
    }

    fetchExams();
  }, [setExams]);

  // useMemo closure captures exams, searchQuery at render time
  const filteredExams = useMemo(
    function filterByQuery() {
      if (!searchQuery.trim()) return exams;
      const query = searchQuery.toLowerCase();
      return exams.filter(function matchTitle(exam) {
        return exam.title.toLowerCase().includes(query);
      });
    },
    [exams, searchQuery]
  );

  const totalPages = Math.max(1, Math.ceil(filteredExams.length / pageSize));

  const paginatedExams = useMemo(
    function paginateExams() {
      const startIndex = (currentPage - 1) * pageSize;
      return filteredExams.slice(startIndex, startIndex + pageSize);
    },
    [filteredExams, currentPage, pageSize]
  );

  // Reset page on search or page size change
  const handleSearchChange = useCallback(function onSearch(value: string) {
    setSearchQuery(value);
    setCurrentPage(1);
  }, []);

  const handlePageSizeChange = useCallback(function onPageSizeChange(value: string) {
    setPageSize(Number(value));
    setCurrentPage(1);
  }, []);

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
    <div className="w-full max-w-7xl mx-auto space-y-6">
      {/* Top bar: title, search, create button */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Online Tests</h1>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 sm:w-80">
            <Input
              placeholder="Search by exam title"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="pr-10 bg-card"
            />
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          </div>
          <Link href="/employer/exams/create">
            <Button className="bg-primary hover:bg-primary/90 text-white whitespace-nowrap w-full sm:w-auto">
              Create Online Test
            </Button>
          </Link>
        </div>
      </div>

      {/* Exam cards grid */}
      {filteredExams.length === 0 ? (
        <div className="bg-card rounded-lg border py-16">
          <Empty>
            <Empty.Icon>
              <FileQuestion className="h-10 w-10" />
            </Empty.Icon>
            <Empty.Title>No Online Test Available</Empty.Title>
            <Empty.Description>
              Currently, there are no online tests available. Please check back
              later for updates.
            </Empty.Description>
            {exams.length === 0 && (
              <Empty.Actions>
                <Link href="/employer/exams/create">
                  <Button className="bg-primary hover:bg-primary/90 text-white">
                    Create Online Test
                  </Button>
                </Link>
              </Empty.Actions>
            )}
          </Empty>
        </div>
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-2">
            {paginatedExams.map((exam: Exam) => (
              <ExamCard key={exam.id} exam={exam} />
            ))}
          </div>

          {/* Pagination */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => p - 1)}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm font-medium px-3 py-1 border rounded">
                {currentPage}
              </span>
              <Button
                variant="outline"
                size="icon"
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => p + 1)}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex items-center gap-2 text-sm">
              <span className="text-muted-foreground">Online Test Per Page</span>
              <Select
                value={String(pageSize)}
                onValueChange={handlePageSizeChange}
              >
                <SelectTrigger className="w-16 h-8">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PAGE_SIZE_OPTIONS.map(function renderOption(size) {
                    return (
                      <SelectItem key={size} value={String(size)}>
                        {size}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
