"use client";

import { useEffect, useState } from "react";
import { hasTtsSupport, speakText } from "@/lib/tts";
import { usePreferencesStore } from "@/stores/preferencesStore";

export interface SpeakButtonProps {
  text: string;
  lang?: string | null;
  slow?: boolean;
  label?: string;
}

export function SpeakButton({
  text,
  lang,
  slow = false,
  label = "Listen",
}: SpeakButtonProps) {
  const soundEnabled = usePreferencesStore((s) => s.soundEnabled);
  const [supported, setSupported] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    const check = () => setSupported(hasTtsSupport(lang));
    check();

    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }
    const synth = window.speechSynthesis;
    synth.addEventListener?.("voiceschanged", check);
    return () => {
      synth.removeEventListener?.("voiceschanged", check);
    };
  }, [lang]);

  if (!soundEnabled || !supported || !text.trim()) {
    return null;
  }

  function handleSpeak() {
    setSpeaking(true);
    speakText(text, lang, slow ? 0.65 : 0.95);
    setTimeout(() => setSpeaking(false), 700);
  }

  return (
    <button
      type="button"
      onClick={handleSpeak}
      aria-label={label}
      title={label}
      className={[
        "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border-2 border-b-4 transition-all cursor-pointer",
        speaking
          ? "border-[var(--duo-blue)] bg-[var(--duo-blue)] text-white"
          : "border-[var(--duo-blue)] border-b-[var(--duo-blue-shadow)] bg-[var(--duo-blue-soft)] text-[var(--duo-blue-shadow)] hover:brightness-95",
      ].join(" ")}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
        <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
        <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
      </svg>
    </button>
  );
}
