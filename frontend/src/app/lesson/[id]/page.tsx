"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useEffect } from "react";
import { LessonPlayer } from "@/components/lesson/LessonPlayer";
import { Button } from "@/components/ui";
import { useMe } from "@/hooks/useMe";
import { fetchLesson } from "@/lib/api";
import { getToken, useHasToken } from "@/lib/auth-token";
import { useLessonStore } from "@/stores/lessonStore";

function LessonLoadingFallback() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[var(--bg-primary)]">
      <div className="h-10 w-10 rounded-full border-4 border-[var(--duo-green)] border-t-transparent animate-spin" />
      <p className="text-sm font-extrabold text-[var(--text-secondary)]">
        Preparing your lesson...
      </p>
    </div>
  );
}

function LessonPageInner() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const lessonId = Number(params.id);

  const hasToken = useHasToken();
  const { data: me } = useMe();
  const startLesson = useLessonStore((s) => s.startLesson);
  const reset = useLessonStore((s) => s.reset);
  const loadedLessonId = useLessonStore((s) => s.lesson?.id);

  useEffect(() => {
    if (!getToken()) {
      router.replace("/login");
    }
  }, [router]);

  const {
    data: lesson,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["lesson", lessonId],
    queryFn: () => fetchLesson(lessonId),
    enabled: Number.isFinite(lessonId) && lessonId > 0 && hasToken,
  });

  useEffect(() => {
    if (lesson && me && loadedLessonId !== lesson.id) {
      startLesson(lesson, me.hearts, me.max_hearts);
    }
  }, [lesson, me, loadedLessonId, startLesson]);

  useEffect(() => {
    return () => {
      reset();
    };
  }, [reset]);

  if (isError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[var(--bg-primary)] p-6 text-center">
        <p className="text-lg font-black text-[var(--text-primary)]">
          Could not load this lesson.
        </p>
        <Button variant="secondary" onClick={() => router.push("/learn")}>
          Back to Path
        </Button>
      </div>
    );
  }

  if (isLoading || !lesson || !me) {
    return <LessonLoadingFallback />;
  }

  return <LessonPlayer />;
}

export default function LessonPage() {
  return (
    <Suspense fallback={<LessonLoadingFallback />}>
      <LessonPageInner />
    </Suspense>
  );
}
