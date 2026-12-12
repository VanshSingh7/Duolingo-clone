"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useToastStore } from "@/components/ui";
import { PATH_QUERY_KEY } from "@/hooks/usePath";
import { fetchMe, switchCourse } from "@/lib/api";
import { useHasToken } from "@/lib/auth-token";
import type { MeResponse } from "@/lib/types";

export const ME_QUERY_KEY = ["me"] as const;

export function useMe() {
  const hasToken = useHasToken();

  return useQuery<MeResponse>({
    queryKey: ME_QUERY_KEY,
    queryFn: fetchMe,
    enabled: hasToken,
  });
}

export function useSwitchCourse() {
  const queryClient = useQueryClient();
  const pushToast = useToastStore((s) => s.push);

  return useMutation({
    mutationFn: (courseId: number) => switchCourse(courseId),
    onSuccess: async (updatedMe) => {
      queryClient.setQueryData(ME_QUERY_KEY, updatedMe);
      await queryClient.invalidateQueries({ queryKey: PATH_QUERY_KEY });
      if (updatedMe.active_course) {
        pushToast({
          title: `Switched to ${updatedMe.active_course.title}`,
          icon: updatedMe.active_course.flag,
          variant: "info",
        });
      }
    },
  });
}
