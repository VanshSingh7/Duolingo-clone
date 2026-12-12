"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { StatsPanel } from "@/components/layout/StatsPanel";
import { TopBar } from "@/components/layout/TopBar";
import { useMe, useSwitchCourse } from "@/hooks/useMe";
import { ApiError } from "@/lib/api";
import { clearToken, getToken } from "@/lib/auth-token";

export default function MainLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { data: me, error } = useMe();
  const switchCourseMutation = useSwitchCourse();

  useEffect(() => {
    if (!getToken()) {
      router.replace("/login");
    }
  }, [router]);

  useEffect(() => {
    if (error instanceof ApiError && error.status === 401) {
      clearToken();
      router.replace("/login");
    }
  }, [error, router]);

  return (
    <div className="flex min-h-screen bg-[var(--bg-primary)]">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col pb-16 md:pb-0">
        <TopBar
          me={me}
          switchingCourse={switchCourseMutation.isPending}
          onSelectCourse={(courseId) => switchCourseMutation.mutate(courseId)}
        />
        <div className="mx-auto flex w-full max-w-6xl flex-1">
          <main className="min-w-0 flex-1 px-4 py-6 md:px-8">{children}</main>
          <StatsPanel me={me} />
        </div>
      </div>
    </div>
  );
}
