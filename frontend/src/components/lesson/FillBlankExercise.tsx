"use client";

import { useState } from "react";
import { SpeakButton } from "@/components/lesson/SpeakButton";
import type { FillBlankPayload } from "@/lib/types";

export interface FillBlankExerciseProps {
  payload: FillBlankPayload;
  disabled: boolean;
  onAnswerChange: (answer: string, canCheck: boolean) => void;
}

export function FillBlankExercise({
  payload,
  disabled,
  onAnswerChange,
}: FillBlankExerciseProps) {
  const [selected, setSelected] = useState("");
  const parts = payload.sentence.split("___");

  function choose(value: string) {
    if (disabled) return;
    setSelected(value);
    onAnswerChange(value, value.trim().length > 0);
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-xs font-black uppercase tracking-wider text-[var(--duo-green)]">
          Complete the sentence
        </p>
        <h1 className="mt-1.5 text-2xl font-black text-[var(--text-primary)] sm:text-3xl">
          {payload.prompt}
        </h1>
      </div>

      <div className="rounded-3xl border-2 border-[var(--border-color)] bg-[var(--bg-card)] p-6">
        <div className="flex items-start gap-3">
          {payload.sentence_lang ? (
            <SpeakButton
              text={payload.sentence.replace("___", selected || "...")}
              lang={payload.sentence_lang}
            />
          ) : null}
          <p className="text-xl font-extrabold leading-relaxed text-[var(--text-primary)] sm:text-2xl">
          {parts[0]}
          <span
            className={[
              "mx-1.5 inline-flex min-w-[92px] items-center justify-center rounded-xl border-2 px-3 py-1 text-lg font-black transition-colors",
              selected
                ? "border-[var(--duo-blue)] bg-[var(--duo-blue-soft)] text-[var(--duo-blue-shadow)]"
                : "border-dashed border-[var(--border-strong)] bg-[var(--bg-secondary)] text-[var(--text-muted)]",
            ].join(" ")}
          >
            {selected || "______"}
          </span>
          {parts.slice(1).join("___")}
        </p>
        </div>

        {payload.translation ? (
          <p className="mt-3 text-sm font-semibold text-[var(--text-secondary)]">
            “{payload.translation}”
          </p>
        ) : null}
      </div>

      {payload.choices.length > 0 ? (
        <div className="flex flex-wrap justify-center gap-3">
          {payload.choices.map((choice) => {
            const isSelected = selected === choice;
            return (
              <button
                key={choice}
                type="button"
                disabled={disabled}
                onClick={() => choose(choice)}
                className={[
                  "rounded-2xl border-2 border-b-4 px-5 py-3 text-base font-extrabold transition-all cursor-pointer disabled:cursor-default",
                  isSelected
                    ? "border-[var(--duo-blue)] bg-[var(--duo-blue-soft)] text-[var(--duo-blue-shadow)]"
                    : "border-[var(--border-color)] border-b-[var(--border-strong)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]",
                ].join(" ")}
              >
                {choice}
              </button>
            );
          })}
        </div>
      ) : (
        <input
          type="text"
          value={selected}
          disabled={disabled}
          onChange={(e) => choose(e.target.value)}
          placeholder="Type the missing word..."
          className="w-full rounded-2xl border-2 border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-3.5 text-base font-bold text-[var(--text-primary)] outline-none focus:border-[var(--duo-blue)]"
        />
      )}
    </div>
  );
}
