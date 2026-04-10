import { NextResponse } from "next/server";
import { getCandidateExamsForCandidate } from "@/lib/mock-db";
import type { ApiResponse, CandidateExamWithDetails } from "@/lib/types";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const candidateId = searchParams.get("candidateId");

    if (!candidateId) {
      return NextResponse.json<ApiResponse<null>>(
        { success: false, error: "Candidate ID is required" },
        { status: 400 }
      );
    }

    const examsWithDetails = getCandidateExamsForCandidate(candidateId);

    return NextResponse.json<ApiResponse<CandidateExamWithDetails[]>>({
      success: true,
      data: examsWithDetails,
    });
  } catch {
    return NextResponse.json<ApiResponse<null>>(
      { success: false, error: "Failed to fetch candidate exams" },
      { status: 500 }
    );
  }
}
