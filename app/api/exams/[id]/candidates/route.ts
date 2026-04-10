import { NextResponse } from "next/server";
import { getCandidatesForExam, getExamById } from "@/lib/mock-db";
import type { ApiResponse, CandidateExamCandidateSummary } from "@/lib/types";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const exam = getExamById(id);
    if (!exam) {
      return NextResponse.json<ApiResponse<null>>(
        { success: false, error: "Exam not found" },
        { status: 404 }
      );
    }

    const candidates = getCandidatesForExam(id);

    return NextResponse.json<ApiResponse<CandidateExamCandidateSummary[]>>({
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
