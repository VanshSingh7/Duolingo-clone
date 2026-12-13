"use client";

import { useState } from "react";
import { SpeakButton } from "@/components/lesson/SpeakButton";
import { OwlMascot } from "@/components/ui";
import type { TranslateBankPayload } from "@/lib/types";

export interface TranslateBankExerciseProps {
  payload: TranslateBankPayload;
  disabled: boolean;
  onAnswerChange: (answer: string[], canCheck: boolean) => void;
}

export function TranslateBankExercise({
  payload,
  disabled,
  onAnswerChange,
}: TranslateBankExerciseProps) {
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [dragPos, setDragPos] = useState<number | null>(null);

  function commitSelection(nextIndices: number[]) {
    setSelectedIndices(nextIndices);
    const tokens = nextIndices.map((i) => payload.word_bank[i]);
    onAnswerChange(tokens, tokens.length > 0);
  }

  function addToken(bankIndex: number) {
    if (disabled || selectedIndices.includes(bankIndex)) return;
    commitSelection([...selectedIndices, bankIndex]);
  }

  function removeToken(trayPos: number) {
    if (disabled) return;
    commitSelection(selectedIndices.filter((_, idx) => idx !== trayPos));
  }

  function handleDropOnTray(targetPos: number) {
    if (disabled || dragPos === null || dragPos === targetPos) return;
    const next = [...selectedIndices];
    const [moved] = next.splice(dragPos, 1);
    next.splice(targetPos, 0, moved);
    setDragPos(null);
    commitSelection(next);
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-black text-[var(--text-primary)] sm:text-[28px]">
          Write this in{" "}
          {payload.target_lang === "fr"
            ? "French"
            : payload.target_lang === "es"
              ? "Spanish"
              : "target language"}
        </h1>

        <div className="mt-4 flex items-center gap-4">
          <OwlMascot mood="thinking" size={74} className="shrink-0" />
          <div className="relative flex items-center gap-3 rounded-2xl border-2 border-[var(--border-color)] bg-[var(--bg-card)] px-5 py-3.5 text-lg font-extrabold text-[var(--text-primary)]">
            <span className="absolute -left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 rotate-45 border-b-2 border-l-2 border-[var(--border-color)] bg-[var(--bg-card)]" />
            <SpeakButton
              text={payload.prompt}
              lang={payload.prompt_lang ?? "en"}
            />
            <span>{payload.prompt}</span>
          </div>
        </div>
        {payload.hint ? (
          <p className="mt-2 text-sm font-bold text-[var(--text-secondary)]">
            Hint: {payload.hint}
          </p>
        ) : null}
      </div>

      {/* Duolingo-style lined answer tray */}
      <div className="min-h-[104px] border-y-2 border-[var(--border-color)] py-4">
        {selectedIndices.length === 0 ? (
          <p className="py-4 text-center text-sm font-bold text-[var(--text-muted)]">
            Tap words below to build your sentence
          </p>
        ) : (
          <div className="flex flex-wrap gap-2.5">
            {selectedIndices.map((bankIdx, trayPos) => (
              <button
                key={`${trayPos}-${bankIdx}`}
                type="button"
                draggable={!disabled}
                disabled={disabled}
                onDragStart={() => setDragPos(trayPos)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDropOnTray(trayPos)}
                onClick={() => removeToken(trayPos)}
                className="rounded-2xl border-2 border-[var(--border-color)] border-b-4 border-b-[var(--border-strong)] bg-[var(--bg-card)] px-4 py-2.5 text-sm font-extrabold text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer disabled:cursor-default"
              >
                {payload.word_bank[bankIdx]}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Word bank */}
      <div className="flex flex-wrap justify-center gap-2.5 pt-2">
        {payload.word_bank.map((word, idx) => {
          const picked = selectedIndices.includes(idx);
          return (
            <button
              key={`${idx}-${word}`}
              type="button"
              disabled={disabled || picked}
              onClick={() => addToken(idx)}
              className={[
                "rounded-2xl border-2 px-4 py-2.5 text-sm font-extrabold transition-all",
                picked
                  ? "border-transparent bg-[var(--border-color)] text-transparent select-none cursor-default"
                  : "border-[var(--border-color)] border-b-4 border-b-[var(--border-strong)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)] active:translate-y-[2px] cursor-pointer",
              ].join(" ")}
            >
              {word}
            </button>
          );
        })}
      </div>
    </div>
  );
}
