"use client";

import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui";
import { fetchLeaderboard } from "@/lib/api";
import { useHasToken } from "@/lib/auth-token";

const MEDALS: Record<number, string> = {
  1: "🥇",
  2: "🥈",
  3: "🥉",
};

export default function LeaderboardPage() {
  const hasToken = useHasToken();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["leaderboard"],
    queryFn: fetchLeaderboard,
    enabled: hasToken,
  });

  if (!hasToken || isLoading) {
    return (
      <div className="flex flex-col gap-3 py-4">
        <div className="h-28 w-full animate-pulse rounded-3xl bg-[var(--bg-secondary)]" />
        {[0, 1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-16 w-full animate-pulse rounded-2xl bg-[var(--bg-secondary)]"
          />
        ))}
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="rounded-3xl border-2 border-[var(--border-color)] bg-[var(--bg-card)] p-8 text-center">
        <p className="text-base font-extrabold text-[var(--text-primary)]">
          Could not load the leaderboard.
        </p>
        <Button variant="secondary" className="mt-4" onClick={() => refetch()}>
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 pb-8">
      <div className="rounded-3xl border-b-4 border-[#1899D6] bg-gradient-to-r from-[#1CB0F6] to-[#1899D6] p-6 text-white">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 text-3xl shadow-inner">
              🛡️
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-widest text-white/85">
                Weekly Standings ({data.period_start} – {data.period_end})
              </p>
              <h1 className="mt-0.5 text-2xl font-black">{data.league}</h1>
              <p className="mt-0.5 text-xs font-bold text-white/90">
                Top 10 advance to the next league!
              </p>
            </div>
          </div>

          {data.current_user_rank ? (
            <div className="rounded-2xl bg-black/20 px-4 py-2 text-center">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-white/80">
                Your Rank
              </p>
              <p className="text-xl font-black">#{data.current_user_rank}</p>
            </div>
          ) : null}
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border-2 border-[var(--border-color)] bg-[var(--bg-card)]">
        {data.entries.map((entry, idx) => {
          const isTop10Cutoff = idx === 10;
          return (
            <div key={entry.user_id}>
              {isTop10Cutoff ? (
                <div className="border-y border-dashed border-[var(--duo-green)] bg-[var(--duo-green-soft)]/50 px-5 py-1.5 text-center text-[11px] font-black uppercase tracking-wider text-[var(--duo-green-shadow)]">
                  ▲ Promotion Zone (Top 10)
                </div>
              ) : null}
              <div
                className={[
                  "flex items-center justify-between gap-4 px-5 py-3.5 transition-colors",
                  idx > 0 ? "border-t border-[var(--border-color)]" : "",
                  entry.is_current_user
                    ? "bg-[var(--duo-blue-soft)]"
                    : "hover:bg-[var(--bg-hover)]",
                ].join(" ")}
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <span className="w-8 text-center text-base font-black text-[var(--text-secondary)]">
                    {MEDALS[entry.rank] ?? entry.rank}
                  </span>

                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[var(--border-color)] bg-[var(--bg-secondary)] text-lg overflow-hidden">
                    {entry.avatar?.startsWith("http") ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={entry.avatar}
                        alt={entry.username}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span>{entry.avatar ?? "🦉"}</span>
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-black text-[var(--text-primary)]">
                        {entry.username}
                      </p>
                      {entry.is_current_user ? (
                        <span className="rounded-full bg-[var(--duo-blue)] px-2 py-0.5 text-[10px] font-black uppercase text-white">
                          You
                        </span>
                      ) : null}
                    </div>
                    <p className="text-xs font-bold text-[var(--text-muted)]">
                      🔥 {entry.streak_count}d streak • {entry.xp_total} total XP
                    </p>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <p className="text-sm font-black text-[var(--text-primary)]">
                    {entry.weekly_xp} XP
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
