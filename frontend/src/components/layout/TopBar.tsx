"use client";

import { useEffect, useRef, useState } from "react";
import type { MeResponse } from "@/lib/types";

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

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b-2 border-[var(--border-color)] bg-[var(--bg-primary)]/95 px-4 py-3 backdrop-blur-sm md:px-6">
      <div className="relative" ref={menuRef}>
        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          disabled={!me || switchingCourse}
          aria-expanded={menuOpen}
          className="flex items-center gap-2 rounded-2xl border-2 border-[var(--border-color)] bg-[var(--bg-card)] px-3 py-1.5 text-sm font-extrabold text-[var(--text-primary)] hover:bg-[var(--bg-hover)] disabled:opacity-60 cursor-pointer"
        >
          <span className="text-xl leading-none">{active?.flag ?? "🌐"}</span>
          <span className="hidden sm:inline">
            {active?.title ?? "Select Course"}
          </span>
          <span className="text-xs text-[var(--text-muted)]">▾</span>
        </button>

        {menuOpen && me ? (
          <div className="absolute left-0 top-full mt-2 w-56 rounded-2xl border-2 border-[var(--border-color)] bg-[var(--bg-card)] p-2 shadow-xl">
            <p className="px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
              My Courses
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
                      "flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-extrabold transition-colors cursor-pointer",
                      isSelected
                        ? "bg-[var(--duo-blue-soft)] text-[var(--duo-blue-shadow)]"
                        : "text-[var(--text-primary)] hover:bg-[var(--bg-hover)]",
                    ].join(" ")}
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="text-lg leading-none">{course.flag}</span>
                      <span>{course.title}</span>
                    </span>
                    {isSelected ? <span className="text-xs">✓</span> : null}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>

      <div className="flex items-center gap-3 sm:gap-5">
        <div
          className="flex items-center gap-1.5 text-sm font-extrabold text-[var(--duo-orange)]"
          title="Daily streak"
        >
          <span className="text-lg leading-none">🔥</span>
          <span>{me?.streak_count ?? 0}</span>
        </div>

        <div
          className="flex items-center gap-1.5 text-sm font-extrabold text-[var(--duo-gold-shadow)]"
          title={`Total XP (${me?.today_xp ?? 0}/${me?.daily_goal_xp ?? 20} today)`}
        >
          <span className="text-lg leading-none">⚡</span>
          <span>{me?.xp_total ?? 0}</span>
          <span className="hidden md:inline rounded-full bg-amber-400/15 px-2 py-0.5 text-[11px] font-black text-[var(--duo-gold-shadow)]">
            {me?.today_xp ?? 0}/{me?.daily_goal_xp ?? 20}
          </span>
        </div>

        <div
          className="flex items-center gap-1.5 text-sm font-extrabold text-[var(--duo-blue)]"
          title="Gems"
        >
          <span className="text-lg leading-none">💎</span>
          <span>{me?.gems ?? 0}</span>
        </div>

        <div
          className="flex items-center gap-1.5 text-sm font-extrabold text-[var(--duo-red)]"
          title={
            me?.next_heart_in_sec
              ? `Next heart in ${Math.ceil(me.next_heart_in_sec / 60)}m`
              : "Full hearts"
          }
        >
          <span className="text-lg leading-none">❤️</span>
          <span>{me?.hearts ?? 5}</span>
        </div>
      </div>
    </header>
  );
}
