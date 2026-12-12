"use client";

import { useState } from "react";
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
        <p className="text-xs font-black uppercase tracking-wider text-[var(--duo-blue)]">
          Write this in{" "}
          {payload.target_lang === "fr"
            ? "French"
            : payload.target_lang === "es"
              ? "Spanish"
              : "target language"}
        </p>

        <div className="mt-3 flex items-center gap-4">
          <OwlMascot mood="thinking" size={64} className="shrink-0" />
          <div className="relative rounded-2xl border-2 border-[var(--border-color)] bg-[var(--bg-card)] px-5 py-3.5 text-lg font-extrabold text-[var(--text-primary)]">
            {payload.prompt}
          </div>
        </div>
        {payload.hint ? (
          <p className="mt-2 text-sm font-semibold text-[var(--text-secondary)]">
            Hint: {payload.hint}
          </p>
        ) : null}
      </div>

      {/* Answer tray */}
      <div className="min-h-[84px] rounded-2xl border-2 border-b-4 border-[var(--border-color)] bg-[var(--bg-secondary)] p-3.5">
        {selectedIndices.length === 0 ? (
          <p className="py-3 text-center text-sm font-bold text-[var(--text-muted)]">
            Tap words below to build your translation
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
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
                className="rounded-xl border-2 border-[var(--border-color)] border-b-4 border-b-[var(--border-strong)] bg-[var(--bg-card)] px-3.5 py-2 text-sm font-extrabold text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer disabled:cursor-default"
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
                "rounded-xl border-2 px-4 py-2.5 text-sm font-extrabold transition-all",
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
