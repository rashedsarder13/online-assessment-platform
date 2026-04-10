import { NextResponse } from "next/server";
import { mockCandidateExams } from "@/lib/mock-data";
import type { ApiResponse, CandidateExam } from "@/lib/types";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const candidateExamIndex = mockCandidateExams.findIndex(
      (ce) => ce.id === id
    );

    if (candidateExamIndex === -1) {
      return NextResponse.json<ApiResponse<null>>(
        { success: false, error: "Candidate exam not found" },
        { status: 404 }
      );
    }

    // Update the candidate exam
    const updatedExam: CandidateExam = {
      ...mockCandidateExams[candidateExamIndex],
      status: "completed",
      completedAt: new Date().toISOString(),
      answers: body.answers || mockCandidateExams[candidateExamIndex].answers,
      tabSwitchCount:
        body.tabSwitchCount ??
        mockCandidateExams[candidateExamIndex].tabSwitchCount,
      fullscreenExitCount:
        body.fullscreenExitCount ??
        mockCandidateExams[candidateExamIndex].fullscreenExitCount,
    };

    // In a real app, this would update the database
    mockCandidateExams[candidateExamIndex] = updatedExam;

    return NextResponse.json<ApiResponse<CandidateExam>>({
      success: true,
      data: updatedExam,
    });
  } catch {
    return NextResponse.json<ApiResponse<null>>(
      { success: false, error: "Failed to submit exam" },
      { status: 500 }
    );
  }
}
