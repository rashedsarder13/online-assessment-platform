import { NextResponse } from "next/server";
import { mockCandidateExams, mockUsers, mockExams } from "@/lib/mock-data";
import type { ApiResponse } from "@/lib/types";

interface CandidateWithStatus {
  id: string;
  name: string;
  email: string;
  status: "pending" | "in-progress" | "completed";
  tabSwitchCount: number;
  fullscreenExitCount: number;
  startedAt?: string;
  completedAt?: string;
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Check if exam exists
    const exam = mockExams.find((e) => e.id === id);
    if (!exam) {
      return NextResponse.json<ApiResponse<null>>(
        { success: false, error: "Exam not found" },
        { status: 404 }
      );
    }

    // Get all candidate exams for this exam
    const candidateExamsForExam = mockCandidateExams.filter(
      (ce) => ce.examId === id
    );

    // Map to candidate details
    const candidates: CandidateWithStatus[] = candidateExamsForExam.map(
      (ce) => {
        const user = mockUsers.find((u) => u.id === ce.candidateId);
        return {
          id: ce.candidateId,
          name: user?.name || "Unknown",
          email: user?.email || "Unknown",
          status: ce.status,
          tabSwitchCount: ce.tabSwitchCount,
          fullscreenExitCount: ce.fullscreenExitCount,
          startedAt: ce.startedAt,
          completedAt: ce.completedAt,
        };
      }
    );

    return NextResponse.json<ApiResponse<CandidateWithStatus[]>>({
      success: true,
      data: candidates,
    });
  } catch {
    return NextResponse.json<ApiResponse<null>>(
      { success: false, error: "Failed to fetch candidates" },
      { status: 500 }
    );
  }
}
