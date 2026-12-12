"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchCoursePath } from "@/lib/api";
import { useHasToken } from "@/lib/auth-token";
import type { CoursePathResponse } from "@/lib/types";

export const PATH_QUERY_KEY = ["course-path"] as const;

export function usePath(enabled = true) {
  const hasToken = useHasToken();

  return useQuery<CoursePathResponse>({
    queryKey: PATH_QUERY_KEY,
    queryFn: fetchCoursePath,
    enabled: enabled && hasToken,
  });
}
