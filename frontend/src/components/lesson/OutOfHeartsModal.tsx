"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Button, Modal, OwlMascot, useToastStore } from "@/components/ui";
import { ME_QUERY_KEY, useMe } from "@/hooks/useMe";
import { ApiError, refillHearts } from "@/lib/api";
import type { MeResponse } from "@/lib/types";
import { useLessonStore } from "@/stores/lessonStore";

const REFILL_COST_GEMS = 350;

export function OutOfHeartsModal({ onQuit }: { onQuit: () => void }) {
  const queryClient = useQueryClient();
  const { data: me } = useMe();
  const pushToast = useToastStore((s) => s.push);
  const { status, restoreFullHearts, enterPracticeMode } = useLessonStore();
  const [error, setError] = useState<string | null>(null);

  const refillMutation = useMutation({
    mutationFn: () => refillHearts(true),
    onSuccess: (res) => {
      setError(null);
      queryClient.setQueryData<MeResponse>(ME_QUERY_KEY, (prev) =>
        prev
          ? {
              ...prev,
              hearts: res.hearts,
              max_hearts: res.max_hearts,
              gems: res.gems,
              next_heart_in_sec: null,
            }
          : prev
      );
      queryClient.invalidateQueries({ queryKey: ME_QUERY_KEY });
      restoreFullHearts();
      pushToast({
        title: "Hearts refilled!",
        description: `Spent ${res.gems_spent} gems (${res.gems} left)`,
        icon: "❤️",
        variant: "success",
      });
    },
    onError: (err) => {
      setError(
        err instanceof ApiError ? err.detail : "Could not refill hearts."
      );
    },
  });

  const gems = me?.gems ?? 0;
  const canAfford = gems >= REFILL_COST_GEMS;

  return (
    <Modal open={status === "out_of_hearts"} maxWidthClass="max-w-md">
      <div className="flex flex-col items-center text-center">
        <OwlMascot mood="sad" size={84} />
        <h2 className="mt-3 text-2xl font-black text-[var(--text-primary)]">
          You ran out of hearts!
        </h2>
        <p className="mt-1.5 text-sm font-semibold text-[var(--text-secondary)]">
          Refill your hearts with gems, switch to practice mode, or take a break.
        </p>

        {error ? (
          <div className="mt-4 w-full rounded-2xl border-2 border-[var(--duo-red)] bg-[var(--duo-red-soft)] px-4 py-2.5 text-xs font-bold text-[var(--duo-red-shadow)]">
            {error}
          </div>
        ) : null}

        <div className="mt-6 flex w-full flex-col gap-3">
          <Button
            variant="secondary"
            size="lg"
            fullWidth
            disabled={!canAfford}
            loading={refillMutation.isPending}
            onClick={() => refillMutation.mutate()}
          >
            Refill Hearts ({REFILL_COST_GEMS} 💎)
          </Button>
          {!canAfford ? (
            <p className="-mt-1 text-xs font-bold text-[var(--text-muted)]">
              You have {gems} 💎 (need {REFILL_COST_GEMS} 💎)
            </p>
          ) : null}

          <Button
            variant="primary"
            size="lg"
            fullWidth
            disabled={refillMutation.isPending}
            onClick={enterPracticeMode}
          >
            Practice Mode (+1 ❤️)
          </Button>

          <Button
            variant="outline"
            size="md"
            fullWidth
            disabled={refillMutation.isPending}
            onClick={onQuit}
          >
            Quit Lesson
          </Button>
        </div>
      </div>
    </Modal>
  );
}
