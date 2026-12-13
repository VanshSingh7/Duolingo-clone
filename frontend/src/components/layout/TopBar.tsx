"use client";

import { useEffect, useRef, useState } from "react";
import { FlagIcon } from "@/components/ui";
import { useIsClient } from "@/lib/auth-token";
import type { MeResponse } from "@/lib/types";
import { usePreferencesStore } from "@/stores/preferencesStore";

export interface TopBarProps {
  me?: MeResponse;
  onSelectCourse?: (courseId: number) => void;
  switchingCourse?: boolean;
}

export function TopBar({
  me,
  onSelectCourse,
  switchingCourse = false,
}: TopBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const isClient = useIsClient();
  const { darkMode, toggleDarkMode } = usePreferencesStore();

  useEffect(() => {
    if (!menuOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [menuOpen]);

  const active = me?.active_course;
  const streak = me?.streak_count ?? 0;

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b-2 border-[var(--border-color)] bg-[var(--bg-primary)]/95 px-4 py-3 backdrop-blur-sm md:px-6">
      <div className="relative" ref={menuRef}>
        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          disabled={!me || switchingCourse}
          aria-expanded={menuOpen}
          className="flex items-center gap-2 rounded-2xl border-2 border-[var(--border-color)] border-b-[3px] bg-[var(--bg-card)] px-3 py-1.5 text-sm font-extrabold text-[var(--text-primary)] hover:bg-[var(--bg-hover)] disabled:opacity-60 cursor-pointer"
        >
          <FlagIcon
            lang={active?.to_language}
            fallback={active?.flag}
            size={24}
          />
          <span className="hidden sm:inline">
            {active?.title ?? "Course"}
          </span>
          <span className="text-[10px] text-[var(--text-muted)]">▼</span>
        </button>

        {menuOpen && me ? (
          <div className="animate-pop-in absolute left-0 top-full mt-2 w-60 rounded-2xl border-2 border-[var(--border-color)] bg-[var(--bg-card)] p-2 shadow-xl">
            <p className="px-2.5 py-1 text-[11px] font-black uppercase tracking-wider text-[var(--text-muted)]">
              Courses
            </p>
            <div className="mt-1 flex flex-col gap-1">
              {me.courses.map((course) => {
                const isSelected = course.id === me.active_course_id;
                return (
                  <button
                    key={course.id}
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      if (!isSelected) onSelectCourse?.(course.id);
                    }}
                    className={[
                      "flex w-full items-center justify-between rounded-xl border-2 px-3 py-2 text-left text-sm font-extrabold transition-colors cursor-pointer",
                      isSelected
                        ? "border-[var(--duo-blue-border)] bg-[var(--duo-blue-soft)] text-[var(--duo-blue-text)]"
                        : "border-transparent text-[var(--text-primary)] hover:bg-[var(--bg-hover)]",
                    ].join(" ")}
                  >
                    <span className="flex items-center gap-2.5">
                      <FlagIcon
                        lang={course.to_language}
                        fallback={course.flag}
                        size={22}
                      />
                      <span>{course.title}</span>
                    </span>
                    {isSelected ? (
                      <span className="text-xs font-black">✓</span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>

      <div className="flex items-center gap-3 sm:gap-5">
        <div
          className={`flex items-center gap-1.5 rounded-xl px-2 py-1 text-sm font-black ${
            streak > 0
              ? "text-[var(--duo-orange)]"
              : "text-[var(--text-muted)] grayscale"
          }`}
          title="Daily streak"
        >
          <span className="text-lg leading-none">🔥</span>
          <span>{streak}</span>
        </div>

        <div
          className="flex items-center gap-1.5 rounded-xl px-2 py-1 text-sm font-black text-[var(--duo-gold-shadow)]"
          title={`Total XP (${me?.today_xp ?? 0}/${me?.daily_goal_xp ?? 20} today)`}
        >
          <span className="text-lg leading-none">⚡</span>
          <span>{me?.xp_total ?? 0}</span>
          <span className="hidden md:inline rounded-full bg-amber-400/15 px-2 py-0.5 text-[11px] font-black text-[var(--duo-gold-shadow)]">
            {me?.today_xp ?? 0}/{me?.daily_goal_xp ?? 20}
          </span>
        </div>

        <div
          className="flex items-center gap-1.5 rounded-xl px-2 py-1 text-sm font-black text-[var(--duo-blue)]"
          title="Gems"
        >
          <span className="text-lg leading-none">💎</span>
          <span>{me?.gems ?? 0}</span>
        </div>

        <div
          className="flex items-center gap-1.5 rounded-xl px-2 py-1 text-sm font-black text-[var(--duo-red)]"
          title={
            me?.next_heart_in_sec
              ? `Next heart in ${Math.ceil(me.next_heart_in_sec / 60)}m`
              : "Full hearts"
          }
        >
          <span className="text-lg leading-none">❤️</span>
          <span>{me?.hearts ?? 5}</span>
        </div>

        <button
          type="button"
          onClick={toggleDarkMode}
          aria-label={
            isClient && darkMode ? "Switch to light mode" : "Switch to dark mode"
          }
          title={isClient && darkMode ? "Light mode" : "Dark mode"}
          className="flex h-8 w-8 items-center justify-center rounded-xl border-2 border-[var(--border-color)] bg-[var(--bg-card)] text-sm hover:bg-[var(--bg-hover)] cursor-pointer"
        >
          {isClient && darkMode ? "☀️" : "🌙"}
        </button>
      </div>
    </header>
  );
}
