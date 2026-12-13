"use client";

import { PathView } from "@/components/path/PathView";
import { Button, FlagIcon, ProgressBar } from "@/components/ui";
import { useMe, useSwitchCourse } from "@/hooks/useMe";
import { usePath } from "@/hooks/usePath";
import { useHasToken } from "@/lib/auth-token";

export default function LearnPage() {
  const hasToken = useHasToken();
  const { data: me } = useMe();
  const switchCourseMutation = useSwitchCourse();
  const { data: path, isLoading, isFetching, isError, refetch } = usePath();

  if (!hasToken || isLoading) {
    return (
      <div className="flex flex-col gap-6 py-4">
        <div className="h-24 w-full animate-pulse rounded-3xl bg-[var(--bg-secondary)]" />
        <div className="flex flex-col items-center gap-6">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-24 w-24 animate-pulse rounded-full bg-[var(--bg-secondary)]"
            />
          ))}
        </div>
      </div>
    );
  }

  if (isError || !path) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 rounded-3xl border-2 border-[var(--border-color)] bg-[var(--bg-card)] p-8 text-center">
        <p className="text-base font-extrabold text-[var(--text-primary)]">
          Could not load your learning path.
        </p>
        <Button variant="secondary" onClick={() => refetch()}>
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {me && me.courses.length > 1 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-3">
          <div className="flex items-center gap-3">
            <FlagIcon
              lang={path.course.to_language}
              fallback={path.course.flag}
              size={28}
            />
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                Active Course
              </p>
              <p className="text-sm font-black text-[var(--text-primary)]">
                {path.course.title}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {me.courses.map((course) => {
              const active = course.id === path.course.id;
              return (
                <button
                  key={course.id}
                  type="button"
                  disabled={active || switchCourseMutation.isPending}
                  onClick={() => switchCourseMutation.mutate(course.id)}
                  className={[
                    "flex items-center gap-2 rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold transition-colors cursor-pointer disabled:cursor-default",
                    active
                      ? "border-[var(--duo-green)] bg-[var(--duo-green-soft)] text-[var(--duo-green-shadow)]"
                      : "border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]",
                  ].join(" ")}
                >
                  <FlagIcon
                    lang={course.to_language}
                    fallback={course.flag}
                    size={18}
                  />
                  <span>{course.title}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      <div className={isFetching || switchCourseMutation.isPending ? "opacity-60 transition-opacity" : ""}>
        {me ? (
          <div className="mb-5 flex items-center justify-between gap-4 rounded-2xl border-2 border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-3 xl:hidden">
            <span className="text-xs font-black uppercase tracking-wider text-[var(--text-secondary)]">
              Daily Goal
            </span>
            <div className="flex-1">
              <ProgressBar
                value={me.today_xp}
                max={me.daily_goal_xp}
                color={
                  me.today_xp >= me.daily_goal_xp
                    ? "var(--duo-green)"
                    : "var(--duo-gold)"
                }
                heightClass="h-3"
              />
            </div>
            <span className="text-xs font-black text-[var(--text-primary)]">
              {me.today_xp}/{me.daily_goal_xp} XP
            </span>
          </div>
        ) : null}
        <PathView path={path} />
      </div>
    </div>
  );
}
