import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User, Exam, CandidateExam, QuestionSet } from "./types";

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (user: User) => void;
  logout: () => void;
}

interface ExamState {
  exams: Exam[];
  candidateExams: CandidateExam[];
  currentExam: CandidateExam | null;
  setExams: (exams: Exam[]) => void;
  addExam: (exam: Exam) => void;
  setCandidateExams: (exams: CandidateExam[]) => void;
  setCurrentExam: (exam: CandidateExam | null) => void;
  updateCurrentExam: (updates: Partial<CandidateExam>) => void;
  submitExam: () => void;
}

interface ExamFormState {
  step: number;
  formData: {
    title: string;
    totalCandidates: number;
    totalSlots: number;
    totalQuestionSets: number;
    questionType: "checkbox" | "radio" | "text";
    startTime: string;
    endTime: string;
    duration: number;
    negativeMarking: boolean;
    questionSets: QuestionSet[];
  };
  setStep: (step: number) => void;
  updateFormData: (data: Partial<ExamFormState["formData"]>) => void;
  addQuestionSet: (questionSet: QuestionSet) => void;
  updateQuestionSet: (id: string, questionSet: QuestionSet) => void;
  deleteQuestionSet: (id: string) => void;
  resetForm: () => void;
}

// Auth Store
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      login: (user) => set({ user, isAuthenticated: true }),
      logout: () => set({ user: null, isAuthenticated: false }),
    }),
    {
      name: "auth-storage",
    }
  )
);

// Exam Store
export const useExamStore = create<ExamState>()(
  persist(
    (set, get) => ({
      exams: [],
      candidateExams: [],
      currentExam: null,
      setExams: (exams) => set({ exams }),
      addExam: (exam) => set((state) => ({ exams: [...state.exams, exam] })),
      setCandidateExams: (candidateExams) => set({ candidateExams }),
      setCurrentExam: (currentExam) => set({ currentExam }),
      updateCurrentExam: (updates) =>
        set((state) => ({
          currentExam: state.currentExam
            ? { ...state.currentExam, ...updates }
            : null,
        })),
      submitExam: () => {
        const { currentExam, candidateExams } = get();
        if (currentExam) {
          const updatedExam: CandidateExam = {
            ...currentExam,
            status: "completed",
            completedAt: new Date().toISOString(),
          };
          set({
            currentExam: null,
            candidateExams: candidateExams.map((ce) =>
              ce.id === updatedExam.id ? updatedExam : ce
            ),
          });
        }
      },
    }),
    {
      name: "exam-storage",
    }
  )
);

// Exam Form Store (for multi-step form)
const initialFormData: ExamFormState["formData"] = {
  title: "",
  totalCandidates: 0,
  totalSlots: 1,
  totalQuestionSets: 1,
  questionType: "radio",
  startTime: "",
  endTime: "",
  duration: 60,
  negativeMarking: false,
  questionSets: [],
};

export const useExamFormStore = create<ExamFormState>()((set) => ({
  step: 1,
  formData: initialFormData,
  setStep: (step) => set({ step }),
  updateFormData: (data) =>
    set((state) => ({
      formData: { ...state.formData, ...data },
    })),
  addQuestionSet: (questionSet) =>
    set((state) => ({
      formData: {
        ...state.formData,
        questionSets: [...state.formData.questionSets, questionSet],
      },
    })),
  updateQuestionSet: (id, questionSet) =>
    set((state) => ({
      formData: {
        ...state.formData,
        questionSets: state.formData.questionSets.map((qs) =>
          qs.id === id ? questionSet : qs
        ),
      },
    })),
  deleteQuestionSet: (id) =>
    set((state) => ({
      formData: {
        ...state.formData,
        questionSets: state.formData.questionSets.filter((qs) => qs.id !== id),
      },
    })),
  resetForm: () => set({ step: 1, formData: initialFormData }),
}));
