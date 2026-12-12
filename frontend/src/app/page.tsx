"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { getToken } from "@/lib/auth-token";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    router.replace(getToken() ? "/learn" : "/login");
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg-primary)]">
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="text-5xl animate-bounce">🦉</span>
        <p className="text-sm font-extrabold uppercase tracking-wider text-[var(--text-secondary)]">
          Loading DuoClone...
        </p>
      </div>
    </div>
  );
}
