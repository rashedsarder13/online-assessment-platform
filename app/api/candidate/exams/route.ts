import { NextResponse } from "next/server";
import { mockCandidateExams, mockExams } from "@/lib/mock-data";
import type { ApiResponse, CandidateExam, Exam } from "@/lib/types";

interface CandidateExamWithDetails extends CandidateExam {
  examDetails: Exam;
}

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

    // Get all exams for this candidate
    const candidateExams = mockCandidateExams.filter(
      (ce) => ce.candidateId === candidateId
    );

    // Add exam details to each candidate exam
    const examsWithDetails: CandidateExamWithDetails[] = candidateExams.map(
      (ce) => {
        const examDetails = mockExams.find((e) => e.id === ce.examId);
        return {
          ...ce,
          examDetails: examDetails!,
        };
      }
    );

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
