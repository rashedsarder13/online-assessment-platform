import { NextResponse } from "next/server";
import { getCandidateExamById, submitCandidateExam } from "@/lib/mock-db";
import type { ApiResponse, CandidateExam } from "@/lib/types";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const existingCandidateExam = getCandidateExamById(id);

    if (!existingCandidateExam) {
      return NextResponse.json<ApiResponse<null>>(
        { success: false, error: "Candidate exam not found" },
        { status: 404 }
      );
    }

    const updatedExam = submitCandidateExam(id, body);

    return NextResponse.json<ApiResponse<CandidateExam>>({
      success: true,
      data: updatedExam!,
    });
  } catch {
    return NextResponse.json<ApiResponse<null>>(
      { success: false, error: "Failed to submit exam" },
      { status: 500 }
    );
  }
}
