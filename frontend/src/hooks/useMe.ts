"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchMe, switchCourse } from "@/lib/api";
import { getToken } from "@/lib/auth-token";
import type { MeResponse } from "@/lib/types";

export const ME_QUERY_KEY = ["me"] as const;

export function useMe() {
  const hasToken = typeof window !== "undefined" && Boolean(getToken());

  return useQuery<MeResponse>({
    queryKey: ME_QUERY_KEY,
    queryFn: fetchMe,
    enabled: hasToken,
  });
}

export function useSwitchCourse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (courseId: number) => switchCourse(courseId),
    onSuccess: (updatedMe) => {
      queryClient.setQueryData(ME_QUERY_KEY, updatedMe);
      queryClient.invalidateQueries({ queryKey: ["course-path"] });
    },
  });
}
