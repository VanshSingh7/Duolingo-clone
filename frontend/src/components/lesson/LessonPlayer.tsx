"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { FeedbackBar } from "@/components/lesson/FeedbackBar";
import { FillBlankExercise } from "@/components/lesson/FillBlankExercise";
import { LessonComplete } from "@/components/lesson/LessonComplete";
import { MatchPairsExercise } from "@/components/lesson/MatchPairsExercise";
import { MultipleChoiceExercise } from "@/components/lesson/MultipleChoiceExercise";
import { TranslateBankExercise } from "@/components/lesson/TranslateBankExercise";
import { TypeAnswerExercise } from "@/components/lesson/TypeAnswerExercise";
import { Button, ProgressBar } from "@/components/ui";
import { gradeExercise } from "@/lib/grading";
import { useLessonStore } from "@/stores/lessonStore";

export function LessonPlayer() {
  const router = useRouter();
  const {
    lesson,
    queue,
    initialTotal,
    masteredCount,
    index,
    hearts,
    practiceMode,
    canCheck,
    lastResult,
    status,
    setDraftAnswer,
    submitCheck,
    continueNext,
    reset,
  } = useLessonStore();

  const currentExercise = queue[index];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Enter") return;
      if (status === "playing" && canCheck) {
        e.preventDefault();
        submitCheck(gradeExercise);
      } else if (status === "feedback") {
        e.preventDefault();
        continueNext();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [status, canCheck, submitCheck, continueNext]);

  if (!lesson) return null;

  if (status === "complete") {
    return <LessonComplete />;
  }

  function handleClose() {
    reset();
    router.push("/learn");
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-primary)]">
      {/* Header */}
      <header className="mx-auto flex w-full max-w-4xl items-center gap-4 px-4 py-6 sm:px-6">
        <button
          type="button"
          onClick={handleClose}
          aria-label="Exit lesson"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-2xl font-bold text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          ×
        </button>

        <div className="flex-1">
          <ProgressBar
            value={masteredCount}
            max={initialTotal || 1}
            heightClass="h-4"
            label="Lesson progress"
          />
        </div>

        <div className="flex shrink-0 items-center gap-1.5 text-base font-black text-[var(--duo-red)]">
          {practiceMode ? (
            <span className="rounded-full bg-[var(--duo-blue-soft)] px-3 py-1 text-xs font-extrabold uppercase text-[var(--duo-blue-shadow)]">
              Practice
            </span>
          ) : (
            <>
              <span aria-hidden="true">❤️</span>
              <span>{hearts}</span>
            </>
          )}
        </div>
      </header>

      {/* Main exercise viewport */}
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-4 py-4 sm:px-6">
        {currentExercise ? (
          <div key={`${index}-${currentExercise.id}`}>
            {index >= initialTotal ? (
              <div className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-[var(--duo-gold)]/20 px-3 py-1 text-xs font-black uppercase tracking-wider text-[var(--duo-orange-shadow)]">
                <span>🔁</span>
                <span>Previous mistake — let&apos;s try again</span>
              </div>
            ) : null}
            {currentExercise.payload.type === "multiple_choice" ? (
              <MultipleChoiceExercise
                payload={currentExercise.payload}
                disabled={status !== "playing"}
                onAnswerChange={setDraftAnswer}
              />
            ) : currentExercise.payload.type === "translate_bank" ? (
              <TranslateBankExercise
                payload={currentExercise.payload}
                disabled={status !== "playing"}
                onAnswerChange={setDraftAnswer}
              />
            ) : currentExercise.payload.type === "match_pairs" ? (
              <MatchPairsExercise
                payload={currentExercise.payload}
                disabled={status !== "playing"}
                onAnswerChange={setDraftAnswer}
              />
            ) : currentExercise.payload.type === "fill_blank" ? (
              <FillBlankExercise
                payload={currentExercise.payload}
                disabled={status !== "playing"}
                onAnswerChange={setDraftAnswer}
              />
            ) : currentExercise.payload.type === "type_answer" ? (
              <TypeAnswerExercise
                payload={currentExercise.payload}
                disabled={status !== "playing"}
                onAnswerChange={setDraftAnswer}
              />
            ) : (
              <div className="rounded-3xl border-2 border-[var(--border-color)] bg-[var(--bg-card)] p-6 text-center">
                <p className="text-sm font-bold text-[var(--text-secondary)]">
                  Unsupported exercise type: {currentExercise.type}
                </p>
              </div>
            )}
          </div>
        ) : null}
      </main>

      {/* Footer / Feedback */}
      {status === "feedback" && lastResult ? (
        <FeedbackBar result={lastResult} onContinue={continueNext} />
      ) : (
        <footer className="border-t-2 border-[var(--border-color)] bg-[var(--bg-primary)]">
          <div className="mx-auto flex w-full max-w-4xl items-center justify-between gap-4 px-4 py-5 sm:px-6">
            <Button variant="outline" size="md" onClick={handleClose}>
              Quit
            </Button>
            <Button
              variant="primary"
              size="lg"
              disabled={!canCheck || status !== "playing"}
              onClick={() => submitCheck(gradeExercise)}
              className="min-w-[140px]"
            >
              Check
            </Button>
          </div>
        </footer>
      )}
    </div>
  );
}
