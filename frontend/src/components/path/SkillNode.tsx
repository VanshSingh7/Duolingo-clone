"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui";
import type { SkillPathItem } from "@/lib/types";

const SKILL_ICONS: Record<string, string> = {
  wave: "👋",
  utensils: "🍽️",
  users: "👥",
  compass: "🧭",
  clock: "🕒",
  zap: "⚡",
  star: "⭐",
};

export interface SkillNodeProps {
  skill: SkillPathItem;
  unitColor: string;
  isCurrent?: boolean;
  offsetPx?: number;
}

export function SkillNode({
  skill,
  unitColor,
  isCurrent = false,
  offsetPx = 0,
}: SkillNodeProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  const isLocked = skill.state === "locked";
  const isDone = skill.state === "done";
  const progressRatio =
    skill.levels_count > 0
      ? Math.min(1, skill.level_completed / skill.levels_count)
      : 0;

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progressRatio);

  const icon = isLocked
    ? "🔒"
    : SKILL_ICONS[skill.icon] ?? (isDone ? "👑" : "⭐");

  const accent = unitColor || "#58CC02";
  const ringColor = isDone ? "#FFC800" : accent;
  const nodeBg = isLocked ? "var(--duo-locked)" : isDone ? "#FFC800" : accent;
  const nodeShadow = isLocked
    ? "var(--duo-locked-shadow)"
    : isDone
      ? "#CC9400"
      : `color-mix(in srgb, ${accent} 68%, black)`;

  return (
    <div
      ref={containerRef}
      className="relative flex flex-col items-center text-center"
      style={{
        transform: `translateX(${offsetPx}px)`,
        zIndex: open ? 50 : 1,
      }}
    >
      <div className="relative flex h-24 w-24 items-center justify-center">
        {isCurrent ? (
          <>
            <span
              className="animate-pulse-halo pointer-events-none absolute inset-0 rounded-full"
              style={{ backgroundColor: accent }}
            />
            <div className="animate-float-bounce pointer-events-none absolute -top-10 z-20 rounded-xl border-2 border-[var(--border-color)] bg-[var(--bg-card)] px-3.5 py-1 text-xs font-black uppercase tracking-wider text-[var(--duo-green)] shadow-md">
              {skill.level_completed > 0 ? "Continue" : "Start"}
              <span className="absolute -bottom-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-[var(--border-color)] bg-[var(--bg-card)]" />
            </div>
          </>
        ) : null}

        <svg
          className="pointer-events-none absolute inset-0 h-24 w-24 -rotate-90"
          viewBox="0 0 100 100"
          aria-hidden="true"
        >
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="var(--border-color)"
            strokeWidth="7"
            opacity={isLocked ? 0.45 : 0.9}
          />
          {progressRatio > 0 ? (
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke={ringColor}
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
            />
          ) : null}
        </svg>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={`${skill.title} — ${
            isLocked ? "Locked" : isDone ? "Completed" : "Available"
          }`}
          className={[
            "relative z-10 flex h-[70px] w-[70px] items-center justify-center rounded-full border-t-2 border-white/35 text-2xl transition-transform cursor-pointer",
            isLocked
              ? "opacity-85"
              : "hover:scale-105 active:translate-y-1",
          ].join(" ")}
          style={{
            backgroundColor: nodeBg,
            boxShadow: `0 6px 0 ${nodeShadow}`,
          }}
        >
          <span aria-hidden="true">{icon}</span>
        </button>

        {skill.crowns > 0 ? (
          <span
            title={`${skill.crowns} crown${skill.crowns > 1 ? "s" : ""}`}
            className="absolute -bottom-0.5 -right-0.5 z-20 flex items-center gap-0.5 rounded-full border-2 border-[var(--bg-card)] bg-[var(--duo-gold)] px-1.5 py-0.5 text-[10px] font-black text-[#593a00] shadow"
          >
            👑 {skill.crowns}
          </span>
        ) : null}
      </div>

      <p
        className={`mt-2 text-sm font-extrabold ${
          isLocked ? "text-[var(--text-muted)]" : "text-[var(--text-primary)]"
        }`}
      >
        {skill.title}
      </p>
      <p className="text-[11px] font-bold text-[var(--text-secondary)]">
        Level {skill.level_completed}/{skill.levels_count}
      </p>

      {/* Duolingo-style Skill Popover */}
      {open ? (
        <div
          className="animate-pop-in absolute top-[104px] z-30 w-64 sm:w-72 max-w-[calc(100vw-2rem)] rounded-3xl border-2 p-4 text-left shadow-2xl"
          style={{
            backgroundColor: isLocked ? "var(--bg-card)" : accent,
            borderColor: isLocked
              ? "var(--border-color)"
              : `color-mix(in srgb, ${accent} 75%, black)`,
            color: isLocked ? "var(--text-primary)" : "#ffffff",
          }}
        >
          <span
            className="absolute -top-2 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rotate-45 border-l-2 border-t-2"
            style={{
              backgroundColor: isLocked ? "var(--bg-card)" : accent,
              borderColor: isLocked ? "var(--border-color)" : "rgba(0,0,0,0.15)",
            }}
          />

          <p className="text-base font-black">{skill.title}</p>
          <p
            className={`mt-0.5 text-xs font-bold ${
              isLocked ? "text-[var(--text-secondary)]" : "text-white/90"
            }`}
          >
            {isLocked
              ? "Complete all levels above to unlock this skill!"
              : isDone
                ? "All levels mastered! Pick any level to practice."
                : `Lesson ${Math.min(skill.level_completed + 1, skill.levels_count)} of ${skill.levels_count}`}
          </p>

          {!isLocked && skill.lessons.length > 0 ? (
            <div className="mt-3 flex flex-col gap-2">
              <div className="grid grid-cols-2 gap-2">
                {skill.lessons.map((lesson) => {
                  const unlocked =
                    lesson.level_index <= skill.level_completed + 1;
                  return unlocked ? (
                    <Link
                      key={lesson.id}
                      href={`/lesson/${lesson.id}`}
                      onClick={() => setOpen(false)}
                      className="flex items-center justify-between rounded-xl bg-black/15 px-3 py-2 text-xs font-black text-white hover:bg-black/25"
                    >
                      <span>Level {lesson.level_index}</span>
                      <span>{lesson.completed ? "✓" : "▶"}</span>
                    </Link>
                  ) : (
                    <div
                      key={lesson.id}
                      className="flex items-center justify-between rounded-xl bg-black/10 px-3 py-2 text-xs font-bold text-white/60"
                    >
                      <span>Level {lesson.level_index}</span>
                      <span>🔒</span>
                    </div>
                  );
                })}
              </div>

              {skill.next_lesson_id ? (
                <Link
                  href={`/lesson/${skill.next_lesson_id}`}
                  onClick={() => setOpen(false)}
                >
                  <Button
                    variant="outline"
                    size="sm"
                    fullWidth
                    style={{ color: isDone ? "#B37F00" : accent }}
                    className="!bg-white !border-[#E5E5E5] !border-b-[#CECECE] hover:!bg-[#F7F7F7]"
                  >
                    {isDone ? "Practice +15 XP" : "Start +15 XP"}
                  </Button>
                </Link>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
