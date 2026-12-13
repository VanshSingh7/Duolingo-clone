"use client";

import { create } from "zustand";
import type {
  AnswerSubmission,
  ExerciseOut,
  LessonResponse,
} from "@/lib/types";

export type LessonStatus =
  | "idle"
  | "playing"
  | "feedback"
  | "complete"
  | "out_of_hearts";

export interface FeedbackResult {
  correct: boolean;
  correctAnswerDisplay: string;
}

export type ExerciseGradeFn = (
  exercise: ExerciseOut,
  answer: unknown
) => FeedbackResult;

interface LessonState {
  lesson: LessonResponse | null;
  queue: ExerciseOut[];
  initialTotal: number;
  masteredCount: number;
  index: number;
  hearts: number;
  maxHearts: number;
  practiceMode: boolean;
  startedAt: number | null;
  answersLog: AnswerSubmission[];
  currentAnswer: unknown;
  canCheck: boolean;
  lastResult: FeedbackResult | null;
  status: LessonStatus;

  startLesson: (
    lesson: LessonResponse,
    hearts: number,
    maxHearts: number,
    practice?: boolean
  ) => void;
  setDraftAnswer: (answer: unknown, canCheck: boolean) => void;
  submitCheck: (gradeFn: ExerciseGradeFn) => void;
  continueNext: () => void;
  restoreFullHearts: () => void;
  enterPracticeMode: () => void;
  reset: () => void;
}

export const useLessonStore = create<LessonState>((set, get) => ({
  lesson: null,
  queue: [],
  initialTotal: 0,
  masteredCount: 0,
  index: 0,
  hearts: 5,
  maxHearts: 5,
  practiceMode: false,
  startedAt: null,
  answersLog: [],
  currentAnswer: null,
  canCheck: false,
  lastResult: null,
  status: "idle",

  startLesson: (lesson, hearts, maxHearts, practice = false) =>
    set({
      lesson,
      queue: [...lesson.exercises],
      initialTotal: lesson.exercises.length,
      masteredCount: 0,
      index: 0,
      hearts,
      maxHearts,
      practiceMode: practice,
      startedAt: Date.now(),
      answersLog: [],
      currentAnswer: null,
      canCheck: false,
      lastResult: null,
      status: !practice && hearts <= 0 ? "out_of_hearts" : "playing",
    }),

  setDraftAnswer: (answer, canCheck) =>
    set({ currentAnswer: answer, canCheck }),

  submitCheck: (gradeFn) => {
    const {
      queue,
      index,
      currentAnswer,
      answersLog,
      hearts,
      practiceMode,
      masteredCount,
      status,
    } = get();
    if (status !== "playing") return;
    const exercise = queue[index];
    if (!exercise) return;

    const result = gradeFn(exercise, currentAnswer);
    const updatedLog = [
      ...answersLog,
      { exercise_id: exercise.id, answer: currentAnswer },
    ];

    const updatedQueue = result.correct ? queue : [...queue, exercise];
    const updatedHearts =
      result.correct || practiceMode ? hearts : Math.max(0, hearts - 1);

    set({
      answersLog: updatedLog,
      queue: updatedQueue,
      hearts: updatedHearts,
      masteredCount: result.correct ? masteredCount + 1 : masteredCount,
      lastResult: result,
      status: "feedback",
    });
  },

  continueNext: () => {
    const { index, queue, hearts, practiceMode } = get();
    if (!practiceMode && hearts <= 0) {
      set({
        status: "out_of_hearts",
        currentAnswer: null,
        canCheck: false,
        lastResult: null,
      });
      return;
    }

    const nextIndex = index + 1;
    if (nextIndex >= queue.length) {
      set({
        index: nextIndex,
        status: "complete",
        currentAnswer: null,
        canCheck: false,
        lastResult: null,
      });
      return;
    }

    set({
      index: nextIndex,
      status: "playing",
      currentAnswer: null,
      canCheck: false,
      lastResult: null,
    });
  },

  restoreFullHearts: () =>
    set((state) => ({
      hearts: state.maxHearts,
      answersLog: state.answersLog.map((entry) => ({
        ...entry,
        pre_refill: true,
      })),
      status: state.index >= state.queue.length ? "complete" : "playing",
      currentAnswer: null,
      canCheck: false,
      lastResult: null,
    })),

  enterPracticeMode: () =>
    set((state) => ({
      practiceMode: true,
      status: state.index >= state.queue.length ? "complete" : "playing",
      currentAnswer: null,
      canCheck: false,
      lastResult: null,
    })),

  reset: () =>
    set({
      lesson: null,
      queue: [],
      initialTotal: 0,
      masteredCount: 0,
      index: 0,
      hearts: 5,
      maxHearts: 5,
      practiceMode: false,
      startedAt: null,
      answersLog: [],
      currentAnswer: null,
      canCheck: false,
      lastResult: null,
      status: "idle",
    }),
}));
