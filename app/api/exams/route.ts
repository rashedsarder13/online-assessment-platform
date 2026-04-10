import { NextResponse } from "next/server";
import { createExam, getExams } from "@/lib/mock-db";
import type { ApiResponse, Exam, CreateExamFormData } from "@/lib/types";

export async function GET() {
  try {
    return NextResponse.json<ApiResponse<Exam[]>>({
      success: true,
      data: getExams(),
    });
  } catch {
    return NextResponse.json<ApiResponse<null>>(
      { success: false, error: "Failed to fetch exams" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body: CreateExamFormData & { createdBy: string } =
      await request.json();

    // Validate required fields
    if (!body.title || !body.duration || !body.startTime || !body.endTime) {
      return NextResponse.json<ApiResponse<null>>(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      );
    }

    const newExam = createExam(body);

    return NextResponse.json<ApiResponse<Exam>>(
      { success: true, data: newExam },
      { status: 201 }
    );
  } catch {
    return NextResponse.json<ApiResponse<null>>(
      { success: false, error: "Failed to create exam" },
      { status: 500 }
    );
  }
}
