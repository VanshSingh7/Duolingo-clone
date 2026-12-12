"use client";

import { PathView } from "@/components/path/PathView";
import { Button } from "@/components/ui";
import { usePath } from "@/hooks/usePath";

export default function LearnPage() {
  const { data: path, isLoading, isError, refetch } = usePath();

  if (isLoading) {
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

  return <PathView path={path} />;
}
