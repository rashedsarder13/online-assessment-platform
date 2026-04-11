// User types
export type UserRole = "employer" | "candidate";

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

// Question types
export type QuestionType = "checkbox" | "radio" | "text";

export interface Question {
  id: string;
  title: string;
  type: QuestionType;
  options?: string[];
  correctAnswer?: string | string[];
}

export interface QuestionSet {
  id: string;
  name: string;
  questions: Question[];
}

// Exam types
export interface ExamSlot {
  id: string;
  startTime: string;
  endTime: string;
}

export interface Exam {
  id: string;
  title: string;
  totalCandidates: number;
  totalSlots: number;
  questionSets: QuestionSet[];
  questionType: QuestionType;
  startTime: string;
  endTime: string;
  duration: number; // in minutes
  negativeMarking: boolean;
  createdBy: string;
  slots: ExamSlot[];
}

// Candidate exam types
export interface CandidateExam {
  id: string;
  examId: string;
  candidateId: string;
  status: "pending" | "in-progress" | "completed";
  startedAt?: string;
  completedAt?: string;
  answers: Record<string, string | string[]>;
  tabSwitchCount: number;
  fullscreenExitCount: number;
  score?: number;
  maxScore?: number;
  percentage?: number;
  correctAnswers?: number;
  answeredQuestions?: number;
}

export interface CandidateExamWithDetails extends CandidateExam {
  examDetails: Exam;
}

export interface CandidateExamScore {
  score: number;
  maxScore: number;
  percentage: number;
  correctAnswers: number;
  answeredQuestions: number;
}

export interface CandidateExamCandidateSummary {
  id: string;
  name: string;
  email: string;
  status: "pending" | "in-progress" | "completed";
  tabSwitchCount: number;
  fullscreenExitCount: number;
  startedAt?: string;
  completedAt?: string;
  score?: number;
  maxScore?: number;
  percentage?: number;
  answeredQuestions?: number;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// Login credentials
export interface LoginCredentials {
  email: string;
  password: string;
}

// Create exam form data
export interface CreateExamFormData {
  title: string;
  totalCandidates: number;
  totalSlots: number;
  totalQuestionSets: number;
  questionType: QuestionType;
  startTime: string;
  endTime: string;
  duration: number;
  negativeMarking: boolean;
  questionSets: QuestionSet[];
}
