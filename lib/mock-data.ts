import type { User, Exam, CandidateExam, QuestionSet } from "./types";

// Mock Users
export const mockUsers: User[] = [
  {
    id: "emp-1",
    email: "employer@akijibos.com",
    name: "John Admin",
    role: "employer",
  },
  {
    id: "cand-1",
    email: "candidate@akijibos.com",
    name: "Jane Doe",
    role: "candidate",
  },
  {
    id: "cand-2",
    email: "alice@akijibos.com",
    name: "Alice Smith",
    role: "candidate",
  },
  {
    id: "cand-3",
    email: "bob@akijibos.com",
    name: "Bob Johnson",
    role: "candidate",
  },
];

// Mock Question Sets
export const mockQuestionSets: QuestionSet[] = [
  {
    id: "qs-1",
    name: "JavaScript Fundamentals",
    questions: [
      {
        id: "q-1",
        title: "Which of the following is NOT a JavaScript data type?",
        type: "radio",
        options: ["String", "Boolean", "Float", "Undefined"],
        correctAnswer: "Float",
      },
      {
        id: "q-2",
        title: "What is the output of typeof null?",
        type: "radio",
        options: ["null", "undefined", "object", "boolean"],
        correctAnswer: "object",
      },
      {
        id: "q-3",
        title: "Select all valid ways to declare a variable in JavaScript:",
        type: "checkbox",
        options: ["var", "let", "const", "define"],
        correctAnswer: ["var", "let", "const"],
      },
      {
        id: "q-4",
        title: "Explain the difference between == and === in JavaScript.",
        type: "text",
      },
      {
        id: "q-5",
        title: "Which method is used to add an element to the end of an array?",
        type: "radio",
        options: ["push()", "pop()", "shift()", "unshift()"],
        correctAnswer: "push()",
      },
    ],
  },
  {
    id: "qs-2",
    name: "React Basics",
    questions: [
      {
        id: "q-6",
        title: "What hook is used to manage state in functional components?",
        type: "radio",
        options: ["useEffect", "useState", "useContext", "useReducer"],
        correctAnswer: "useState",
      },
      {
        id: "q-7",
        title: "Select all lifecycle phases in React:",
        type: "checkbox",
        options: ["Mounting", "Updating", "Unmounting", "Rendering"],
        correctAnswer: ["Mounting", "Updating", "Unmounting"],
      },
      {
        id: "q-8",
        title: "What is JSX?",
        type: "text",
      },
      {
        id: "q-9",
        title: "Which hook is used for side effects?",
        type: "radio",
        options: ["useState", "useEffect", "useMemo", "useCallback"],
        correctAnswer: "useEffect",
      },
      {
        id: "q-10",
        title: "What is the virtual DOM?",
        type: "text",
      },
    ],
  },
  {
    id: "qs-3",
    name: "TypeScript Essentials",
    questions: [
      {
        id: "q-11",
        title: "Which keyword is used to define an interface in TypeScript?",
        type: "radio",
        options: ["type", "interface", "class", "struct"],
        correctAnswer: "interface",
      },
      {
        id: "q-12",
        title: "Select all primitive types in TypeScript:",
        type: "checkbox",
        options: ["string", "number", "boolean", "array"],
        correctAnswer: ["string", "number", "boolean"],
      },
      {
        id: "q-13",
        title: "Explain the difference between type and interface.",
        type: "text",
      },
      {
        id: "q-14",
        title: "What does the 'readonly' modifier do?",
        type: "radio",
        options: [
          "Makes property immutable",
          "Makes property optional",
          "Makes property private",
          "Makes property static",
        ],
        correctAnswer: "Makes property immutable",
      },
      {
        id: "q-15",
        title: "What is a generic in TypeScript?",
        type: "text",
      },
    ],
  },
];

// Mock Exams
export const mockExams: Exam[] = [
  {
    id: "exam-1",
    title: "Frontend Developer Assessment",
    totalCandidates: 50,
    totalSlots: 5,
    questionSets: [mockQuestionSets[0], mockQuestionSets[1]],
    questionType: "radio",
    startTime: "2026-04-12T09:00:00",
    endTime: "2026-04-12T18:00:00",
    duration: 60,
    negativeMarking: true,
    createdBy: "emp-1",
    slots: [
      { id: "slot-1", startTime: "09:00", endTime: "10:00" },
      { id: "slot-2", startTime: "10:30", endTime: "11:30" },
      { id: "slot-3", startTime: "12:00", endTime: "13:00" },
      { id: "slot-4", startTime: "14:00", endTime: "15:00" },
      { id: "slot-5", startTime: "15:30", endTime: "16:30" },
    ],
  },
  {
    id: "exam-2",
    title: "React Developer Test",
    totalCandidates: 30,
    totalSlots: 3,
    questionSets: [mockQuestionSets[1]],
    questionType: "radio",
    startTime: "2026-04-15T10:00:00",
    endTime: "2026-04-15T17:00:00",
    duration: 45,
    negativeMarking: false,
    createdBy: "emp-1",
    slots: [
      { id: "slot-6", startTime: "10:00", endTime: "10:45" },
      { id: "slot-7", startTime: "12:00", endTime: "12:45" },
      { id: "slot-8", startTime: "14:00", endTime: "14:45" },
    ],
  },
  {
    id: "exam-3",
    title: "TypeScript Proficiency Test",
    totalCandidates: 25,
    totalSlots: 2,
    questionSets: [mockQuestionSets[2]],
    questionType: "checkbox",
    startTime: "2026-04-20T09:00:00",
    endTime: "2026-04-20T15:00:00",
    duration: 30,
    negativeMarking: true,
    createdBy: "emp-1",
    slots: [
      { id: "slot-9", startTime: "09:00", endTime: "09:30" },
      { id: "slot-10", startTime: "13:00", endTime: "13:30" },
    ],
  },
];

// Mock Candidate Exams (assigned exams to candidates)
export const mockCandidateExams: CandidateExam[] = [
  {
    id: "ce-1",
    examId: "exam-1",
    candidateId: "cand-1",
    status: "pending",
    answers: {},
    tabSwitchCount: 0,
    fullscreenExitCount: 0,
  },
  {
    id: "ce-2",
    examId: "exam-2",
    candidateId: "cand-1",
    status: "completed",
    startedAt: "2026-04-15T10:00:00",
    completedAt: "2026-04-15T10:40:00",
    answers: {
      "q-6": "useState",
      "q-7": ["Mounting", "Updating", "Unmounting"],
      "q-8": "JSX is a syntax extension for JavaScript",
      "q-9": "useEffect",
      "q-10": "A lightweight copy of the actual DOM",
    },
    tabSwitchCount: 1,
    fullscreenExitCount: 0,
  },
  {
    id: "ce-3",
    examId: "exam-1",
    candidateId: "cand-2",
    status: "pending",
    answers: {},
    tabSwitchCount: 0,
    fullscreenExitCount: 0,
  },
  {
    id: "ce-4",
    examId: "exam-3",
    candidateId: "cand-1",
    status: "pending",
    answers: {},
    tabSwitchCount: 0,
    fullscreenExitCount: 0,
  },
  {
    id: "ce-5",
    examId: "exam-1",
    candidateId: "cand-3",
    status: "in-progress",
    startedAt: "2026-04-12T09:05:00",
    answers: {
      "q-1": "Float",
    },
    tabSwitchCount: 2,
    fullscreenExitCount: 1,
  },
];

// Password map (for mock auth - in real app, use proper hashing)
export const mockPasswords: Record<string, string> = {
  "employer@akijibos.com": "password123",
  "candidate@akijibos.com": "password123",
  "alice@akijibos.com": "password123",
  "bob@akijibos.com": "password123",
};
