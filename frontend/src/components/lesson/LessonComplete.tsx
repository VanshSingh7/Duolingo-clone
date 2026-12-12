"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import confetti from "canvas-confetti";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button, OwlMascot, useToastStore } from "@/components/ui";
import { ME_QUERY_KEY } from "@/hooks/useMe";
import { PATH_QUERY_KEY } from "@/hooks/usePath";
import { ApiError, completeLesson } from "@/lib/api";
import type { LessonCompleteResponse } from "@/lib/types";
import { useLessonStore } from "@/stores/lessonStore";

function formatDuration(sec: number): string {
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return `${mins}:${rem.toString().padStart(2, "0")}`;
}

export function LessonComplete() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const pushToast = useToastStore((s) => s.push);

  const { lesson, answersLog, startedAt, practiceMode, reset } =
    useLessonStore();

  const [durationSec] = useState(() =>
    startedAt ? Math.max(1, Math.round((Date.now() - startedAt) / 1000)) : 15
  );
  const [result, setResult] = useState<LessonCompleteResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const submittedRef = useRef(false);

  const mutation = useMutation({
    mutationFn: () => {
      if (!lesson) throw new Error("Missing lesson");
      return completeLesson(lesson.id, {
        answers: answersLog,
        duration_sec: durationSec,
        practice: practiceMode,
      });
    },
    onSuccess: (data) => {
      setResult(data);
      queryClient.invalidateQueries({ queryKey: ME_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: PATH_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ["leaderboard"] });
      queryClient.invalidateQueries({ queryKey: ["profile"] });

      confetti({
        particleCount: 90,
        spread: 75,
        origin: { y: 0.6 },
      });

      for (const ach of data.newly_unlocked_achievements) {
        pushToast({
          title: `Achievement Unlocked: ${ach.title}`,
          description: ach.description,
          icon: "🏆",
          variant: "success",
        });
      }
    },
    onError: (err) => {
      setErrorMsg(
        err instanceof ApiError
          ? err.detail
          : "Could not save your lesson progress."
      );
    },
  });

  useEffect(() => {
    if (submittedRef.current || !lesson) return;
    submittedRef.current = true;
    mutation.mutate();
  }, [lesson, mutation]);

  function handleContinue() {
    reset();
    router.push("/learn");
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-primary)] px-4 py-10">
      <div className="w-full max-w-lg rounded-3xl border-2 border-[var(--border-color)] bg-[var(--bg-card)] p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex justify-center">
          <OwlMascot mood="cheering" size={96} />
        </div>

        <h1 className="text-3xl font-black text-[var(--duo-gold-shadow)]">
          {practiceMode ? "Practice Complete!" : "Lesson Complete!"}
        </h1>
        <p className="mt-1.5 text-sm font-bold text-[var(--text-secondary)]">
          {lesson?.skill_title} • Level {lesson?.level_index}
        </p>

        {mutation.isPending && !result ? (
          <div className="my-8 flex flex-col items-center gap-3">
            <div className="h-8 w-8 rounded-full border-4 border-[var(--duo-green)] border-t-transparent animate-spin" />
            <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
              Saving your XP & streak...
            </p>
          </div>
        ) : errorMsg ? (
          <div className="my-6 flex flex-col gap-3 rounded-2xl border-2 border-[var(--duo-red)] bg-[var(--duo-red-soft)] p-4">
            <p className="text-sm font-bold text-[var(--duo-red-shadow)]">
              {errorMsg}
            </p>
            <Button
              variant="danger"
              size="sm"
              onClick={() => {
                setErrorMsg(null);
                mutation.mutate();
              }}
            >
              Retry Save
            </Button>
          </div>
        ) : result ? (
          <>
            <div className="my-7 grid grid-cols-3 gap-3">
              <div className="rounded-2xl border-2 border-[var(--duo-gold)] bg-amber-400/10 p-3.5">
                <p className="text-[11px] font-black uppercase tracking-wider text-[var(--duo-gold-shadow)]">
                  Total XP
                </p>
                <p className="mt-1 text-2xl font-black text-[var(--text-primary)]">
                  +{result.xp_earned}
                </p>
              </div>

              <div className="rounded-2xl border-2 border-[var(--duo-green)] bg-[var(--duo-green-soft)] p-3.5">
                <p className="text-[11px] font-black uppercase tracking-wider text-[var(--duo-green-shadow)]">
                  Accuracy
                </p>
                <p className="mt-1 text-2xl font-black text-[var(--text-primary)]">
                  {result.accuracy}%
                </p>
              </div>

              <div className="rounded-2xl border-2 border-[var(--duo-blue)] bg-[var(--duo-blue-soft)] p-3.5">
                <p className="text-[11px] font-black uppercase tracking-wider text-[var(--duo-blue-shadow)]">
                  Time
                </p>
                <p className="mt-1 text-2xl font-black text-[var(--text-primary)]">
                  {formatDuration(durationSec)}
                </p>
              </div>
            </div>

            {result.newly_unlocked_achievements.length > 0 ? (
              <div className="mb-6 flex flex-col gap-2 text-left">
                <p className="text-xs font-black uppercase tracking-wider text-[var(--text-muted)]">
                  New Achievements
                </p>
                {result.newly_unlocked_achievements.map((ach) => (
                  <div
                    key={ach.code}
                    className="flex items-center gap-3 rounded-2xl border-2 border-[var(--duo-gold)] bg-[var(--bg-secondary)] px-4 py-2.5"
                  >
                    <span className="text-xl">🏆</span>
                    <div>
                      <p className="text-sm font-black text-[var(--text-primary)]">
                        {ach.title}
                      </p>
                      <p className="text-xs font-semibold text-[var(--text-secondary)]">
                        {ach.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
          </>
        ) : null}

        <Button
          variant="primary"
          size="lg"
          fullWidth
          disabled={mutation.isPending}
          onClick={handleContinue}
        >
          Continue
        </Button>
      </div>
    </div>
  );
}
