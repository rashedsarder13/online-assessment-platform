import {
  mockCandidateExams,
  mockExams,
  mockUsers,
} from "@/lib/mock-data";
import type {
  CandidateExam,
  CandidateExamCandidateSummary,
  CandidateExamScore,
  CandidateExamWithDetails,
  CreateExamFormData,
  Exam,
  ExamSlot,
  Question,
  User,
} from "@/lib/types";

interface MockDatabaseState {
  users: User[];
  exams: Exam[];
  candidateExams: CandidateExam[];
}

interface CreateExamPayload extends CreateExamFormData {
  createdBy: string;
}

interface SubmitCandidateExamPayload {
  answers?: Record<string, string | string[]>;
  tabSwitchCount?: number;
  fullscreenExitCount?: number;
}

declare global {
  var __onlineAssessmentMockDb: MockDatabaseState | undefined;
}

function buildInitialState(): MockDatabaseState {
  return {
    users: structuredClone(mockUsers),
    exams: structuredClone(mockExams),
    candidateExams: structuredClone(mockCandidateExams),
  };
}

const database = globalThis.__onlineAssessmentMockDb ?? buildInitialState();

if (!globalThis.__onlineAssessmentMockDb) {
  globalThis.__onlineAssessmentMockDb = database;
}

function getCandidateUsers() {
  return database.users.filter((user) => user.role === "candidate");
}

function ensureCandidatePool(requiredCount: number) {
  const existingCandidates = getCandidateUsers();

  if (existingCandidates.length >= requiredCount) {
    return existingCandidates;
  }

  for (let index = existingCandidates.length + 1; index <= requiredCount; index++) {
    database.users.push({
      id: `cand-auto-${index}`,
      email: `candidate${index}@akijibos.com`,
      name: `Candidate ${index}`,
      role: "candidate",
    });
  }

  return getCandidateUsers();
}

function buildSlots(
  startTime: string,
  endTime: string,
  totalSlots: number,
  examId: string
): ExamSlot[] {
  const start = new Date(startTime).getTime();
  const end = new Date(endTime).getTime();

  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) {
    return Array.from({ length: totalSlots }, (_, index) => ({
      id: `${examId}-slot-${index + 1}`,
      startTime,
      endTime,
    }));
  }

  const slotDuration = Math.floor((end - start) / totalSlots);

  return Array.from({ length: totalSlots }, (_, index) => {
    const slotStart = new Date(start + slotDuration * index).toISOString();
    const slotEnd =
      index === totalSlots - 1
        ? new Date(end).toISOString()
        : new Date(start + slotDuration * (index + 1)).toISOString();

    return {
      id: `${examId}-slot-${index + 1}`,
      startTime: slotStart,
      endTime: slotEnd,
    };
  });
}

function getGradableQuestions(exam: Exam) {
  return exam.questionSets.flatMap((questionSet) => questionSet.questions);
}

function normalizeTextAnswer(value: string) {
  return value.trim().toLowerCase();
}

function isAnswered(answer: string | string[] | undefined) {
  if (Array.isArray(answer)) {
    return answer.length > 0;
  }

  return typeof answer === "string" && answer.trim().length > 0;
}

function isQuestionCorrect(
  question: Question,
  answer: string | string[] | undefined
) {
  if (!isAnswered(answer)) {
    return false;
  }

  if (question.type === "checkbox") {
    const actualAnswers = Array.isArray(answer) ? [...answer].sort() : [];
    const expectedAnswers = Array.isArray(question.correctAnswer)
      ? [...question.correctAnswer].sort()
      : [];

    return (
      actualAnswers.length > 0 &&
      actualAnswers.length === expectedAnswers.length &&
      actualAnswers.every((option, index) => option === expectedAnswers[index])
    );
  }

  if (question.type === "text") {
    return (
      typeof answer === "string" &&
      typeof question.correctAnswer === "string" &&
      normalizeTextAnswer(answer) === normalizeTextAnswer(question.correctAnswer)
    );
  }

  return answer === question.correctAnswer;
}

function calculateScore(
  exam: Exam,
  answers: Record<string, string | string[]>
): CandidateExamScore {
  const questions = getGradableQuestions(exam).filter((question) => {
    if (Array.isArray(question.correctAnswer)) {
      return question.correctAnswer.length > 0;
    }

    return typeof question.correctAnswer === "string"
      ? question.correctAnswer.trim().length > 0
      : false;
  });

  if (questions.length === 0) {
    return {
      score: 0,
      maxScore: 0,
      percentage: 0,
      correctAnswers: 0,
      answeredQuestions: Object.values(answers).filter((answer) => isAnswered(answer)).length,
    };
  }

  let rawScore = 0;
  let correctAnswers = 0;
  let answeredQuestions = 0;

  for (const question of questions) {
    const answer = answers[question.id];
    const answered = isAnswered(answer);

    if (answered) {
      answeredQuestions += 1;
    }

    if (isQuestionCorrect(question, answer)) {
      rawScore += 1;
      correctAnswers += 1;
      continue;
    }

    if (exam.negativeMarking && answered) {
      rawScore -= 0.25;
    }
  }

  const score = Number(Math.max(0, rawScore).toFixed(2));
  const percentage = Number(((score / questions.length) * 100).toFixed(2));

  return {
    score,
    maxScore: questions.length,
    percentage,
    correctAnswers,
    answeredQuestions,
  };
}

function assignCandidatesToExam(exam: Exam) {
  const candidatePool = ensureCandidatePool(exam.totalCandidates).slice(
    0,
    exam.totalCandidates
  );

  const existingAssignments = new Set(
    database.candidateExams
      .filter((candidateExam) => candidateExam.examId === exam.id)
      .map((candidateExam) => candidateExam.candidateId)
  );

  const newAssignments: CandidateExam[] = candidatePool
    .filter((candidate) => !existingAssignments.has(candidate.id))
    .map((candidate, index) => ({
      id: `${exam.id}-candidate-${index + 1}`,
      examId: exam.id,
      candidateId: candidate.id,
      status: "pending",
      answers: {},
      tabSwitchCount: 0,
      fullscreenExitCount: 0,
    }));

  database.candidateExams.push(...newAssignments);
}

export function getUsers() {
  return database.users;
}

export function getExams() {
  return database.exams;
}

export function getExamById(id: string) {
  return database.exams.find((exam) => exam.id === id);
}

export function createExam(payload: CreateExamPayload) {
  const examId = `exam-${Date.now()}`;

  const newExam: Exam = {
    id: examId,
    title: payload.title,
    totalCandidates: payload.totalCandidates,
    totalSlots: payload.totalSlots,
    questionSets: payload.questionSets,
    questionType: payload.questionType,
    startTime: payload.startTime,
    endTime: payload.endTime,
    duration: payload.duration,
    negativeMarking: payload.negativeMarking,
    createdBy: payload.createdBy,
    slots: buildSlots(payload.startTime, payload.endTime, payload.totalSlots, examId),
  };

  database.exams.unshift(newExam);
  assignCandidatesToExam(newExam);

  return newExam;
}

export function getCandidateExamsForCandidate(candidateId: string) {
  const candidateExams = database.candidateExams.filter(
    (candidateExam) => candidateExam.candidateId === candidateId
  );

  return candidateExams.reduce<CandidateExamWithDetails[]>((results, candidateExam) => {
    const examDetails = getExamById(candidateExam.examId);

    if (!examDetails) {
      return results;
    }

    results.push({
      ...candidateExam,
      examDetails,
    });

    return results;
  }, []);
}

export function getCandidateExamById(id: string) {
  return database.candidateExams.find((candidateExam) => candidateExam.id === id);
}

export function startCandidateExam(id: string) {
  const candidateExam = getCandidateExamById(id);

  if (!candidateExam) {
    return null;
  }

  if (candidateExam.status === "completed") {
    return candidateExam;
  }

  const updatedCandidateExam: CandidateExam = {
    ...candidateExam,
    status: "in-progress",
    startedAt: candidateExam.startedAt || new Date().toISOString(),
  };

  database.candidateExams = database.candidateExams.map((entry) =>
    entry.id === id ? updatedCandidateExam : entry
  );

  return updatedCandidateExam;
}

export function submitCandidateExam(
  id: string,
  payload: SubmitCandidateExamPayload
) {
  const candidateExam = getCandidateExamById(id);

  if (!candidateExam) {
    return null;
  }

  const exam = getExamById(candidateExam.examId);

  if (!exam) {
    return null;
  }

  const answers = payload.answers || candidateExam.answers;
  const score = calculateScore(exam, answers);

  const updatedCandidateExam: CandidateExam = {
    ...candidateExam,
    status: "completed",
    startedAt: candidateExam.startedAt || new Date().toISOString(),
    completedAt: new Date().toISOString(),
    answers,
    tabSwitchCount: payload.tabSwitchCount ?? candidateExam.tabSwitchCount,
    fullscreenExitCount:
      payload.fullscreenExitCount ?? candidateExam.fullscreenExitCount,
    ...score,
  };

  database.candidateExams = database.candidateExams.map((entry) =>
    entry.id === id ? updatedCandidateExam : entry
  );

  return updatedCandidateExam;
}

export function getCandidatesForExam(examId: string) {
  return database.candidateExams
    .filter((candidateExam) => candidateExam.examId === examId)
    .map<CandidateExamCandidateSummary>((candidateExam) => {
      const user = database.users.find((entry) => entry.id === candidateExam.candidateId);

      return {
        id: candidateExam.candidateId,
        name: user?.name || "Unknown",
        email: user?.email || "Unknown",
        status: candidateExam.status,
        tabSwitchCount: candidateExam.tabSwitchCount,
        fullscreenExitCount: candidateExam.fullscreenExitCount,
        startedAt: candidateExam.startedAt,
        completedAt: candidateExam.completedAt,
        score: candidateExam.score,
        maxScore: candidateExam.maxScore,
        percentage: candidateExam.percentage,
        answeredQuestions: candidateExam.answeredQuestions,
      };
    });
}