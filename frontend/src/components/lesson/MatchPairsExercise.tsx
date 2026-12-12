"use client";

import { useMemo, useState } from "react";
import type { MatchPair, MatchPairsPayload } from "@/lib/types";

const PAIR_BADGE_COLORS = [
  "border-[var(--duo-blue)] bg-[var(--duo-blue-soft)] text-[var(--duo-blue-shadow)]",
  "border-[var(--duo-purple)] bg-purple-500/10 text-[var(--duo-purple-shadow)]",
  "border-[var(--duo-gold)] bg-amber-400/15 text-[var(--duo-gold-shadow)]",
  "border-[var(--duo-green)] bg-[var(--duo-green-soft)] text-[var(--duo-green-shadow)]",
  "border-[var(--duo-orange)] bg-orange-400/15 text-[var(--duo-orange-shadow)]",
];

function deterministicOrder(items: string[], seedOffset: number): string[] {
  return [...items].sort((a, b) => {
    const score = (s: string) =>
      s
        .split("")
        .reduce((acc, ch, i) => acc + ch.charCodeAt(0) * (i + 1 + seedOffset), 0) %
      997;
    return score(a) - score(b);
  });
}

export interface MatchPairsExerciseProps {
  payload: MatchPairsPayload;
  disabled: boolean;
  onAnswerChange: (answer: MatchPair[], canCheck: boolean) => void;
}

export function MatchPairsExercise({
  payload,
  disabled,
  onAnswerChange,
}: MatchPairsExerciseProps) {
  const leftItems = useMemo(
    () =>
      deterministicOrder(
        payload.pairs.map((p) => p.left),
        3
      ),
    [payload.pairs]
  );
  const rightItems = useMemo(
    () =>
      deterministicOrder(
        payload.pairs.map((p) => p.right),
        7
      ),
    [payload.pairs]
  );

  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [selectedRight, setSelectedRight] = useState<string | null>(null);
  const [paired, setPaired] = useState<MatchPair[]>([]);

  function updatePairs(nextPairs: MatchPair[]) {
    setPaired(nextPairs);
    onAnswerChange(nextPairs, nextPairs.length === payload.pairs.length);
  }

  function pairItems(left: string, right: string) {
    const filtered = paired.filter((p) => p.left !== left && p.right !== right);
    const next = [...filtered, { left, right }];
    setSelectedLeft(null);
    setSelectedRight(null);
    updatePairs(next);
  }

  function handleLeftClick(left: string) {
    if (disabled) return;
    const existing = paired.find((p) => p.left === left);
    if (existing) {
      updatePairs(paired.filter((p) => p.left !== left));
      return;
    }
    if (selectedRight) {
      pairItems(left, selectedRight);
      return;
    }
    setSelectedLeft((prev) => (prev === left ? null : left));
  }

  function handleRightClick(right: string) {
    if (disabled) return;
    const existing = paired.find((p) => p.right === right);
    if (existing) {
      updatePairs(paired.filter((p) => p.right !== right));
      return;
    }
    if (selectedLeft) {
      pairItems(selectedLeft, right);
      return;
    }
    setSelectedRight((prev) => (prev === right ? null : right));
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-xs font-black uppercase tracking-wider text-[var(--duo-orange)]">
            Match the pairs
          </p>
          <h1 className="mt-1.5 text-2xl font-black text-[var(--text-primary)] sm:text-3xl">
            {payload.prompt}
          </h1>
          <p className="mt-1 text-xs font-semibold text-[var(--text-secondary)]">
            Tap one item from each column to connect them ({paired.length}/
            {payload.pairs.length}).
          </p>
        </div>

        {paired.length > 0 && !disabled ? (
          <button
            type="button"
            onClick={() => {
              setSelectedLeft(null);
              setSelectedRight(null);
              updatePairs([]);
            }}
            className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            Reset
          </button>
        ) : null}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-3">
          {leftItems.map((left) => {
            const pairIdx = paired.findIndex((p) => p.left === left);
            const isSelected = selectedLeft === left;
            const pairStyle =
              pairIdx >= 0
                ? PAIR_BADGE_COLORS[pairIdx % PAIR_BADGE_COLORS.length]
                : "";

            return (
              <button
                key={left}
                type="button"
                disabled={disabled}
                onClick={() => handleLeftClick(left)}
                className={[
                  "flex items-center justify-between rounded-2xl border-2 border-b-4 px-4 py-3.5 text-left text-sm font-extrabold transition-all cursor-pointer disabled:cursor-default",
                  pairIdx >= 0
                    ? pairStyle
                    : isSelected
                      ? "border-[var(--duo-blue)] bg-[var(--duo-blue-soft)] text-[var(--duo-blue-shadow)]"
                      : "border-[var(--border-color)] border-b-[var(--border-strong)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]",
                ].join(" ")}
              >
                <span>{left}</span>
                {pairIdx >= 0 ? (
                  <span className="ml-2 text-xs font-black">#{pairIdx + 1}</span>
                ) : null}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-3">
          {rightItems.map((right) => {
            const pairIdx = paired.findIndex((p) => p.right === right);
            const isSelected = selectedRight === right;
            const pairStyle =
              pairIdx >= 0
                ? PAIR_BADGE_COLORS[pairIdx % PAIR_BADGE_COLORS.length]
                : "";

            return (
              <button
                key={right}
                type="button"
                disabled={disabled}
                onClick={() => handleRightClick(right)}
                className={[
                  "flex items-center justify-between rounded-2xl border-2 border-b-4 px-4 py-3.5 text-left text-sm font-extrabold transition-all cursor-pointer disabled:cursor-default",
                  pairIdx >= 0
                    ? pairStyle
                    : isSelected
                      ? "border-[var(--duo-blue)] bg-[var(--duo-blue-soft)] text-[var(--duo-blue-shadow)]"
                      : "border-[var(--border-color)] border-b-[var(--border-strong)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]",
                ].join(" ")}
              >
                <span>{right}</span>
                {pairIdx >= 0 ? (
                  <span className="ml-2 text-xs font-black">#{pairIdx + 1}</span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
