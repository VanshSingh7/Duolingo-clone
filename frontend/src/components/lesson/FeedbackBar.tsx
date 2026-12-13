"use client";

import { SpeakButton } from "@/components/lesson/SpeakButton";
import { Button } from "@/components/ui";
import type { FeedbackResult } from "@/stores/lessonStore";

export interface FeedbackBarProps {
  result: FeedbackResult;
  speakText?: string;
  speakLang?: string | null;
  onContinue: () => void;
}

export function FeedbackBar({
  result,
  speakText,
  speakLang,
  onContinue,
}: FeedbackBarProps) {
  const isCorrect = result.correct;

  return (
    <div
      role="status"
      aria-live="polite"
      className={[
        "animate-pop-in border-t-2 transition-all duration-200",
        isCorrect
          ? "border-[var(--duo-green)] bg-[var(--duo-green-soft)] text-[var(--duo-green-text)]"
          : "border-[var(--duo-red)] bg-[var(--duo-red-soft)] text-[var(--duo-red-text)]",
      ].join(" ")}
    >
      <div className="mx-auto flex w-full max-w-4xl flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-4 py-6 sm:px-6">
        <div className="flex items-center gap-4">
          <div
            className={[
              "flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-2xl font-black text-white shadow-sm",
              isCorrect ? "bg-[var(--duo-green)]" : "bg-[var(--duo-red)]",
            ].join(" ")}
          >
            {isCorrect ? "✓" : "✕"}
          </div>

          <div>
            <div className="flex items-center gap-2.5">
              <p className="text-xl font-black">
                {isCorrect ? "Great job!" : "Correct solution:"}
              </p>
              {speakText && speakLang ? (
                <SpeakButton
                  text={speakText}
                  lang={speakLang}
                  label="Listen to solution"
                />
              ) : null}
            </div>
            {!isCorrect && result.correctAnswerDisplay ? (
              <p className="mt-0.5 text-base font-extrabold">
                {result.correctAnswerDisplay}
              </p>
            ) : null}
          </div>
        </div>

        <Button
          variant={isCorrect ? "primary" : "danger"}
          size="lg"
          onClick={onContinue}
          className="sm:min-w-[170px]"
        >
          Continue
        </Button>
      </div>
    </div>
  );
}
