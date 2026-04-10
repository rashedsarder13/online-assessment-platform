import { NextResponse } from "next/server";
import { mockExams } from "@/lib/mock-data";
import type { ApiResponse, Exam, CreateExamFormData } from "@/lib/types";

// In-memory store for new exams (resets on server restart)
let exams = [...mockExams];

export async function GET() {
  try {
    return NextResponse.json<ApiResponse<Exam[]>>({
      success: true,
      data: exams,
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

    // Create new exam
    const newExam: Exam = {
      id: `exam-${Date.now()}`,
      title: body.title,
      totalCandidates: body.totalCandidates,
      totalSlots: body.totalSlots,
      questionSets: body.questionSets,
      questionType: body.questionType,
      startTime: body.startTime,
      endTime: body.endTime,
      duration: body.duration,
      negativeMarking: body.negativeMarking,
      createdBy: body.createdBy,
      slots: Array.from({ length: body.totalSlots }, (_, i) => ({
        id: `slot-${Date.now()}-${i}`,
        startTime: body.startTime,
        endTime: body.endTime,
      })),
    };

    exams.push(newExam);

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
