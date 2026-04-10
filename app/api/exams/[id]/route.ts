import { NextResponse } from "next/server";
import { mockExams } from "@/lib/mock-data";
import type { ApiResponse, Exam } from "@/lib/types";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const exam = mockExams.find((e) => e.id === id);

    if (!exam) {
      return NextResponse.json<ApiResponse<null>>(
        { success: false, error: "Exam not found" },
        { status: 404 }
      );
    }

    return NextResponse.json<ApiResponse<Exam>>({
      success: true,
      data: exam,
    });
  } catch {
    return NextResponse.json<ApiResponse<null>>(
      { success: false, error: "Failed to fetch exam" },
      { status: 500 }
    );
  }
}
