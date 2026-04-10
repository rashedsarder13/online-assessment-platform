import { NextResponse } from "next/server";
import { getCandidateExamById, startCandidateExam } from "@/lib/mock-db";
import type { ApiResponse, CandidateExam } from "@/lib/types";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const existingCandidateExam = getCandidateExamById(id);

    if (!existingCandidateExam) {
      return NextResponse.json<ApiResponse<null>>(
        { success: false, error: "Candidate exam not found" },
        { status: 404 }
      );
    }

    if (existingCandidateExam.status === "completed") {
      return NextResponse.json<ApiResponse<null>>(
        { success: false, error: "Exam already completed" },
        { status: 400 }
      );
    }

    const updatedExam = startCandidateExam(id);

    return NextResponse.json<ApiResponse<CandidateExam>>({
      success: true,
      data: updatedExam!,
    });
  } catch {
    return NextResponse.json<ApiResponse<null>>(
      { success: false, error: "Failed to start exam" },
      { status: 500 }
    );
  }
}
