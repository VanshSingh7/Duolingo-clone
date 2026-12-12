"use client";

import Link from "next/link";
import { ProgressBar } from "@/components/ui";
import type { MeResponse } from "@/lib/types";

export function StatsPanel({ me }: { me?: MeResponse }) {
  const todayXp = me?.today_xp ?? 0;
  const dailyGoal = me?.daily_goal_xp ?? 20;
  const goalDone = todayXp >= dailyGoal;

  return (
    <aside className="hidden xl:flex xl:w-80 shrink-0 flex-col gap-5 p-6">
      <section className="rounded-3xl border-2 border-[var(--border-color)] bg-[var(--bg-card)] p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-extrabold text-[var(--text-primary)]">
            Daily Goal
          </h2>
          <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--duo-gold-shadow)]">
            {todayXp} / {dailyGoal} XP
          </span>
        </div>
        <ProgressBar
          value={todayXp}
          max={dailyGoal}
          color={goalDone ? "var(--duo-green)" : "var(--duo-gold)"}
          heightClass="h-3.5"
          label="Daily XP goal"
        />
        <p className="mt-3 text-xs font-semibold text-[var(--text-secondary)]">
          {goalDone
            ? "Daily goal reached! Keep your streak alive."
            : `Earn ${Math.max(0, dailyGoal - todayXp)} more XP today to hit your goal.`}
        </p>
      </section>

      <section className="rounded-3xl border-2 border-[var(--border-color)] bg-[var(--bg-card)] p-5">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-base font-extrabold text-[var(--text-primary)]">
            Sapphire League
          </h2>
          <Link
            href="/leaderboard"
            className="text-xs font-extrabold uppercase tracking-wider text-[var(--duo-blue)] hover:underline"
          >
            View All
          </Link>
        </div>
        <p className="text-xs font-semibold text-[var(--text-secondary)]">
          Complete lessons to earn XP and climb this week&apos;s leaderboard.
        </p>
      </section>

      <section className="rounded-3xl border-2 border-[var(--border-color)] bg-[var(--bg-card)] p-5">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-base font-extrabold text-[var(--text-primary)]">
            Hearts & Gems
          </h2>
          <span className="text-sm font-extrabold text-[var(--duo-red)]">
            ❤️ {me?.hearts ?? 5}/{me?.max_hearts ?? 5}
          </span>
        </div>
        <p className="text-xs font-semibold text-[var(--text-secondary)]">
          Hearts recharge every 30 minutes, or refill anytime for 350 💎.
        </p>
      </section>
    </aside>
  );
}
