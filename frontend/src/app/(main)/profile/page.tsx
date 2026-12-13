"use client";

import { useQuery } from "@tanstack/react-query";
import { Button, FlagIcon, OwlMascot } from "@/components/ui";
import { getAchievementEmoji } from "@/lib/achievements";
import { fetchProfile } from "@/lib/api";
import { useHasToken } from "@/lib/auth-token";

export default function ProfilePage() {
  const hasToken = useHasToken();

  const { data: profile, isLoading, isError, refetch } = useQuery({
    queryKey: ["profile"],
    queryFn: fetchProfile,
    enabled: hasToken,
  });

  if (!hasToken || isLoading) {
    return (
      <div className="flex flex-col gap-6 py-4">
        <div className="h-32 w-full animate-pulse rounded-3xl bg-[var(--bg-secondary)]" />
        <div className="grid grid-cols-2 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-2xl bg-[var(--bg-secondary)]"
            />
          ))}
        </div>
      </div>
    );
  }

  if (isError || !profile) {
    return (
      <div className="rounded-3xl border-2 border-[var(--border-color)] bg-[var(--bg-card)] p-8 text-center">
        <p className="text-base font-extrabold text-[var(--text-primary)]">
          Could not load your profile.
        </p>
        <Button variant="secondary" className="mt-4" onClick={() => refetch()}>
          Try Again
        </Button>
      </div>
    );
  }

  const joinedDate = new Date(profile.created_at).toLocaleDateString(
    undefined,
    { month: "short", year: "numeric" }
  );

  return (
    <div className="flex flex-col gap-8 pb-8">
      {/* Header */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border-2 border-[var(--border-color)] bg-[var(--bg-card)] p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-3xl border-2 border-[var(--border-color)] bg-[var(--duo-green-soft)]">
            {profile.avatar?.startsWith("http") ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.avatar}
                alt={profile.username}
                className="h-full w-full object-cover"
              />
            ) : (
              <OwlMascot mood="happy" size={64} />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-black text-[var(--text-primary)]">
                {profile.username}
              </h1>
              <span className="rounded-full bg-[var(--bg-secondary)] px-2.5 py-0.5 text-[11px] font-black uppercase text-[var(--text-secondary)]">
                {profile.auth_provider}
              </span>
            </div>
            {profile.email ? (
              <p className="text-xs font-bold text-[var(--text-secondary)]">
                {profile.email}
              </p>
            ) : null}
            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs font-bold text-[var(--text-muted)]">
              <span>Joined {joinedDate}</span>
              {profile.active_course ? (
                <>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1.5">
                    <span>Learning</span>
                    <FlagIcon
                      lang={profile.active_course.to_language}
                      fallback={profile.active_course.flag}
                      size={16}
                    />
                    <span>{profile.active_course.title}</span>
                  </span>
                </>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {/* Stats Grid */}
      <section>
        <h2 className="mb-3 text-lg font-black text-[var(--text-primary)]">
          Statistics
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border-2 border-[var(--border-color)] bg-[var(--bg-card)] p-4">
            <p className="text-2xl leading-none">🔥</p>
            <p className="mt-2 text-xl font-black text-[var(--text-primary)]">
              {profile.streak_count}
            </p>
            <p className="text-xs font-bold text-[var(--text-secondary)]">
              Day Streak
            </p>
          </div>

          <div className="rounded-2xl border-2 border-[var(--border-color)] bg-[var(--bg-card)] p-4">
            <p className="text-2xl leading-none">⚡</p>
            <p className="mt-2 text-xl font-black text-[var(--text-primary)]">
              {profile.xp_total}
            </p>
            <p className="text-xs font-bold text-[var(--text-secondary)]">
              Total XP
            </p>
          </div>

          <div className="rounded-2xl border-2 border-[var(--border-color)] bg-[var(--bg-card)] p-4">
            <p className="text-2xl leading-none">📚</p>
            <p className="mt-2 text-xl font-black text-[var(--text-primary)]">
              {profile.lessons_completed}
            </p>
            <p className="text-xs font-bold text-[var(--text-secondary)]">
              Lessons Done
            </p>
          </div>

          <div className="rounded-2xl border-2 border-[var(--border-color)] bg-[var(--bg-card)] p-4">
            <p className="text-2xl leading-none">👑</p>
            <p className="mt-2 text-xl font-black text-[var(--text-primary)]">
              {profile.total_crowns}
            </p>
            <p className="text-xs font-bold text-[var(--text-secondary)]">
              Crowns
            </p>
          </div>
        </div>
      </section>

      {/* Achievements Grid */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-black text-[var(--text-primary)]">
            Achievements
          </h2>
          <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
            {profile.achievements.filter((a) => a.unlocked).length} /{" "}
            {profile.achievements.length} Unlocked
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {profile.achievements.map((ach) => (
            <div
              key={ach.code}
              className={[
                "flex items-center gap-4 rounded-2xl border-2 p-4 transition-colors",
                ach.unlocked
                  ? "border-[var(--duo-gold)] bg-[var(--bg-card)]"
                  : "border-[var(--border-color)] bg-[var(--bg-secondary)] opacity-65",
              ].join(" ")}
            >
              <div
                className={[
                  "flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-2xl",
                  ach.unlocked
                    ? "bg-amber-400/20"
                    : "bg-[var(--border-color)] grayscale",
                ].join(" ")}
              >
                {getAchievementEmoji(ach.icon)}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-black text-[var(--text-primary)]">
                    {ach.title}
                  </p>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-black uppercase ${
                      ach.unlocked
                        ? "bg-[var(--duo-green-soft)] text-[var(--duo-green-text)]"
                        : "bg-[var(--border-color)] text-[var(--text-muted)]"
                    }`}
                  >
                    {ach.unlocked ? "Unlocked" : "Locked"}
                  </span>
                </div>
                <p className="mt-0.5 text-xs font-semibold text-[var(--text-secondary)]">
                  {ach.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
