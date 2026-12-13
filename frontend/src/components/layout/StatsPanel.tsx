"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { DailyGoalRing } from "@/components/gamification/DailyGoalRing";
import { Button, ProgressBar, useToastStore } from "@/components/ui";
import { ME_QUERY_KEY } from "@/hooks/useMe";
import { ApiError, refillHearts } from "@/lib/api";
import type { MeResponse } from "@/lib/types";

export function StatsPanel({ me }: { me?: MeResponse }) {
  const queryClient = useQueryClient();
  const pushToast = useToastStore((s) => s.push);

  const refillMutation = useMutation({
    mutationFn: () => refillHearts(false),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ME_QUERY_KEY });
      pushToast({
        title: "Hearts refilled!",
        description: `Back to ${res.hearts}/${res.max_hearts} hearts`,
        icon: "❤️",
        variant: "success",
      });
    },
    onError: (err) => {
      pushToast({
        title: "Cannot refill hearts",
        description: err instanceof ApiError ? err.detail : "Try again later.",
        variant: "error",
      });
    },
  });

  const todayXp = me?.today_xp ?? 0;
  const dailyGoal = me?.daily_goal_xp ?? 20;
  const goalDone = todayXp >= dailyGoal;
  const hearts = me?.hearts ?? 5;
  const maxHearts = me?.max_hearts ?? 5;
  const gems = me?.gems ?? 0;

  return (
    <aside className="hidden xl:sticky xl:top-[62px] xl:flex xl:w-[340px] xl:self-start shrink-0 flex-col gap-5 p-6">
      {/* League Card */}
      <section className="rounded-3xl border-2 border-[var(--border-color)] bg-[var(--bg-card)] p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-black text-[var(--text-primary)]">
            Sapphire League
          </h2>
          <Link
            href="/leaderboard"
            className="text-xs font-black uppercase tracking-wider text-[var(--duo-blue)] hover:underline"
          >
            View League
          </Link>
        </div>
        <div className="mt-3 flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--duo-blue-soft)] text-2xl">
            🛡️
          </div>
          <p className="text-xs font-bold leading-relaxed text-[var(--text-secondary)]">
            Earn XP in lessons to climb the weekly leaderboard and finish in the
            Top 10 promotion zone!
          </p>
        </div>
      </section>

      {/* Daily Quests / Goal Card */}
      <section className="rounded-3xl border-2 border-[var(--border-color)] bg-[var(--bg-card)] p-5">
        <div className="flex items-center gap-4">
          <DailyGoalRing todayXp={todayXp} dailyGoalXp={dailyGoal} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-black text-[var(--text-primary)]">
                Daily Quest
              </h2>
              <span className="text-lg" aria-hidden="true">
                {goalDone ? "🎁" : "🎯"}
              </span>
            </div>
            <p className="mt-1 text-xs font-bold text-[var(--text-secondary)]">
              {goalDone
                ? "Daily goal completed! Your streak is safe."
                : `Earn ${Math.max(0, dailyGoal - todayXp)} more XP today.`}
            </p>
          </div>
        </div>
        <div className="mt-4">
          <ProgressBar
            value={todayXp}
            max={dailyGoal}
            color={goalDone ? "var(--duo-green)" : "var(--duo-gold)"}
            heightClass="h-3.5"
            label="Daily XP progress"
          />
        </div>
      </section>

      {/* Hearts & Gems Card */}
      <section className="rounded-3xl border-2 border-[var(--border-color)] bg-[var(--bg-card)] p-5">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-base font-black text-[var(--text-primary)]">
            Hearts & Gems
          </h2>
          <span className="text-sm font-black text-[var(--duo-red)]">
            ❤️ {hearts}/{maxHearts}
          </span>
        </div>
        <p className="text-xs font-bold text-[var(--text-secondary)]">
          {hearts < maxHearts && me?.next_heart_in_sec
            ? `Next heart in ${Math.ceil(me.next_heart_in_sec / 60)}m • ${gems} 💎 available`
            : `Full hearts • ${gems} 💎 available`}
        </p>
        {hearts < maxHearts ? (
          <Button
            variant="secondary"
            size="sm"
            fullWidth
            className="mt-3"
            disabled={gems < 350}
            loading={refillMutation.isPending}
            onClick={() => refillMutation.mutate()}
          >
            Refill Hearts (350 💎)
          </Button>
        ) : null}
      </section>
    </aside>
  );
}
