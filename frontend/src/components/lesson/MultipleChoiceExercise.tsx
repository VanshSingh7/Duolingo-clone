"use client";

import { useEffect, useState } from "react";
import { SpeakButton } from "@/components/lesson/SpeakButton";
import type { MultipleChoicePayload } from "@/lib/types";

export interface MultipleChoiceExerciseProps {
  payload: MultipleChoicePayload;
  disabled: boolean;
  onAnswerChange: (answer: number | null, canCheck: boolean) => void;
}

export function MultipleChoiceExercise({
  payload,
  disabled,
  onAnswerChange,
}: MultipleChoiceExerciseProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  function choose(idx: number) {
    if (disabled) return;
    setSelectedIndex(idx);
    onAnswerChange(idx, true);
  }

  useEffect(() => {
    if (disabled) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const num = Number(e.key);
      if (num >= 1 && num <= payload.choices.length) {
        const idx = num - 1;
        setSelectedIndex(idx);
        onAnswerChange(idx, true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [disabled, payload.choices.length, onAnswerChange]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-xs font-black uppercase tracking-wider text-[var(--duo-purple)]">
          Select the right meaning
        </p>
        <div className="mt-1.5 flex items-center gap-3">
          {payload.prompt_lang ? (
            <SpeakButton text={payload.prompt} lang={payload.prompt_lang} />
          ) : null}
          <h1 className="text-2xl font-black text-[var(--text-primary)] sm:text-3xl">
            {payload.prompt}
          </h1>
        </div>
        {payload.hint ? (
          <p className="mt-1.5 text-sm font-semibold text-[var(--text-secondary)]">
            Hint: {payload.hint}
          </p>
        ) : null}
      </div>

      <div className="grid gap-3">
        {payload.choices.map((choice, idx) => {
          const isSelected = selectedIndex === idx;
          return (
            <button
              key={`${idx}-${choice}`}
              type="button"
              disabled={disabled}
              onClick={() => choose(idx)}
              className={[
                "flex items-center gap-4 rounded-2xl border-2 border-b-4 px-5 py-4 text-left transition-all cursor-pointer disabled:cursor-default",
                isSelected
                  ? "border-[var(--duo-blue)] bg-[var(--duo-blue-soft)] text-[var(--duo-blue-shadow)]"
                  : "border-[var(--border-color)] border-b-[var(--border-strong)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]",
              ].join(" ")}
            >
              <span
                className={[
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border-2 text-xs font-black",
                  isSelected
                    ? "border-[var(--duo-blue)] bg-[var(--bg-card)] text-[var(--duo-blue-shadow)]"
                    : "border-[var(--border-color)] text-[var(--text-muted)]",
                ].join(" ")}
              >
                {idx + 1}
              </span>
              <span className="text-base font-extrabold">{choice}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
