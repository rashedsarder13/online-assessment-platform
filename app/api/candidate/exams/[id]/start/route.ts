import { NextResponse } from "next/server";
import { mockCandidateExams } from "@/lib/mock-data";
import type { ApiResponse, CandidateExam } from "@/lib/types";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const candidateExamIndex = mockCandidateExams.findIndex(
      (ce) => ce.id === id
    );

    if (candidateExamIndex === -1) {
      return NextResponse.json<ApiResponse<null>>(
        { success: false, error: "Candidate exam not found" },
        { status: 404 }
      );
    }

    const candidateExam = mockCandidateExams[candidateExamIndex];

    if (candidateExam.status === "completed") {
      return NextResponse.json<ApiResponse<null>>(
        { success: false, error: "Exam already completed" },
        { status: 400 }
      );
    }

    // Update the candidate exam
    const updatedExam: CandidateExam = {
      ...candidateExam,
      status: "in-progress",
      startedAt: candidateExam.startedAt || new Date().toISOString(),
    };

    // In a real app, this would update the database
    mockCandidateExams[candidateExamIndex] = updatedExam;

    return NextResponse.json<ApiResponse<CandidateExam>>({
      success: true,
      data: updatedExam,
    });
  } catch {
    return NextResponse.json<ApiResponse<null>>(
      { success: false, error: "Failed to start exam" },
      { status: 500 }
    );
  }
}
