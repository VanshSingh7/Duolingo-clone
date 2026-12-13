"use client";

import { useRef, useState } from "react";
import { SpeakButton } from "@/components/lesson/SpeakButton";
import { OwlMascot } from "@/components/ui";
import type { TypeAnswerPayload } from "@/lib/types";

const ACCENT_CHARS: Record<string, string[]> = {
  es: ["á", "é", "í", "ó", "ú", "ñ", "ü", "¿", "¡"],
  fr: ["à", "â", "ç", "é", "è", "ê", "î", "ï", "ô", "ù", "û", "œ"],
};

export interface TypeAnswerExerciseProps {
  payload: TypeAnswerPayload;
  disabled: boolean;
  onAnswerChange: (answer: string, canCheck: boolean) => void;
}

export function TypeAnswerExercise({
  payload,
  disabled,
  onAnswerChange,
}: TypeAnswerExerciseProps) {
  const [text, setText] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const accents =
    payload.target_lang && ACCENT_CHARS[payload.target_lang]
      ? ACCENT_CHARS[payload.target_lang]
      : [];

  function updateText(next: string) {
    setText(next);
    onAnswerChange(next, next.trim().length > 0);
  }

  function insertAccent(ch: string) {
    if (disabled) return;
    const input = inputRef.current;
    if (!input) {
      updateText(text + ch);
      return;
    }
    const start = input.selectionStart ?? text.length;
    const end = input.selectionEnd ?? text.length;
    const next = text.slice(0, start) + ch + text.slice(end);
    updateText(next);
    requestAnimationFrame(() => {
      input.focus();
      input.setSelectionRange(start + ch.length, start + ch.length);
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-xs font-black uppercase tracking-wider text-[var(--duo-blue)]">
          Type your answer
        </p>
        <div className="mt-3 flex items-center gap-4">
          <OwlMascot mood="happy" size={64} className="shrink-0" />
          <div className="flex items-center gap-3 rounded-2xl border-2 border-[var(--border-color)] bg-[var(--bg-card)] px-5 py-3.5 text-xl font-black text-[var(--text-primary)]">
            <SpeakButton
              text={payload.prompt}
              lang={payload.prompt_lang ?? "en"}
            />
            <span>{payload.prompt}</span>
          </div>
        </div>
        {payload.hint ? (
          <p className="mt-2 text-sm font-semibold text-[var(--text-secondary)]">
            Hint: {payload.hint}
          </p>
        ) : null}
      </div>

      <input
        ref={inputRef}
        type="text"
        autoFocus
        disabled={disabled}
        value={text}
        onChange={(e) => updateText(e.target.value)}
        placeholder={
          payload.target_lang === "fr"
            ? "Type in French..."
            : payload.target_lang === "es"
              ? "Type in Spanish..."
              : "Type your translation..."
        }
        className="w-full rounded-2xl border-2 border-b-4 border-[var(--border-color)] bg-[var(--bg-secondary)] px-5 py-4 text-lg font-bold text-[var(--text-primary)] outline-none transition-colors focus:border-[var(--duo-blue)] focus:bg-[var(--bg-card)]"
      />

      {accents.length > 0 ? (
        <div className="flex flex-wrap items-center gap-1.5">
          {accents.map((ch) => (
            <button
              key={ch}
              type="button"
              disabled={disabled}
              onClick={() => insertAccent(ch)}
              className="rounded-xl border-2 border-[var(--border-color)] bg-[var(--bg-card)] px-2.5 py-1 text-sm font-extrabold text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer disabled:opacity-50"
            >
              {ch}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
