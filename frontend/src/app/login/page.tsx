"use client";

import { useQueryClient } from "@tanstack/react-query";
import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button, useToastStore } from "@/components/ui";
import { ApiError, loginGoogle, loginGuest } from "@/lib/api";
import { getToken, setToken } from "@/lib/auth-token";

export default function LoginPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: session, status } = useSession();
  const pushToast = useToastStore((s) => s.push);

  const [loadingMode, setLoadingMode] = useState<
    "guest" | "demo" | "google" | null
  >(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (getToken()) {
      router.replace("/learn");
    }
  }, [router]);

  useEffect(() => {
    const idToken = session?.idToken;
    if (status !== "authenticated" || !idToken || getToken()) return;

    let cancelled = false;
    setLoadingMode("google");
    setError(null);

    loginGoogle(idToken)
      .then((res) => {
        if (cancelled) return;
        setToken(res.access_token);
        queryClient.clear();
        pushToast({
          title: `Welcome, ${res.username}!`,
          variant: "success",
          icon: "🦉",
        });
        router.replace("/learn");
      })
      .catch((err) => {
        if (cancelled) return;
        const msg =
          err instanceof ApiError
            ? err.detail
            : "Google sign-in could not be completed.";
        setError(msg);
        setLoadingMode(null);
      });

    return () => {
      cancelled = true;
    };
  }, [session, status, router, queryClient, pushToast]);

  async function handleGuest(demo: boolean) {
    setLoadingMode(demo ? "demo" : "guest");
    setError(null);
    try {
      const res = await loginGuest(demo);
      setToken(res.access_token);
      queryClient.clear();
      pushToast({
        title: demo
          ? "Signed in as Demo Learner"
          : `Welcome, ${res.username}!`,
        variant: "success",
        icon: "🦉",
      });
      router.replace("/learn");
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.detail
          : "Unable to reach the backend API.";
      setError(msg);
      setLoadingMode(null);
    }
  }

  function handleGoogle() {
    setLoadingMode("google");
    setError(null);
    void signIn("google", { callbackUrl: "/login" });
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-secondary)] px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border-2 border-[var(--border-color)] bg-[var(--bg-card)] p-8 shadow-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--duo-green-soft)] text-4xl">
            🦉
          </div>
          <h1 className="text-2xl font-black tracking-tight text-[var(--text-primary)]">
            Learn a language for free.
          </h1>
          <p className="mt-1.5 text-sm font-semibold text-[var(--text-secondary)]">
            Pick up Spanish or French in bite-sized daily lessons.
          </p>
        </div>

        {error ? (
          <div className="mb-4 rounded-2xl border-2 border-[var(--duo-red)] bg-[var(--duo-red-soft)] px-4 py-3 text-sm font-bold text-[var(--duo-red-shadow)]">
            {error}
          </div>
        ) : null}

        <div className="flex flex-col gap-3">
          <Button
            variant="primary"
            size="lg"
            fullWidth
            loading={loadingMode === "guest"}
            disabled={loadingMode !== null}
            onClick={() => handleGuest(false)}
          >
            Start as Guest
          </Button>

          <Button
            variant="secondary"
            size="lg"
            fullWidth
            loading={loadingMode === "demo"}
            disabled={loadingMode !== null}
            onClick={() => handleGuest(true)}
          >
            Try Demo Learner
          </Button>

          <div className="my-2 flex items-center gap-3">
            <div className="h-px flex-1 bg-[var(--border-color)]" />
            <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
              or
            </span>
            <div className="h-px flex-1 bg-[var(--border-color)]" />
          </div>

          <Button
            variant="outline"
            size="lg"
            fullWidth
            loading={loadingMode === "google"}
            disabled={loadingMode !== null}
            onClick={handleGoogle}
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            Continue with Google
          </Button>
        </div>

        <p className="mt-6 text-center text-xs font-semibold text-[var(--text-muted)]">
          Guest progress saves in your browser; Google syncs across sessions.
        </p>
      </div>
    </main>
  );
}
