"use client";

import { useQueryClient } from "@tanstack/react-query";
import { signIn, signOut, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button, FlagIcon, OwlMascot, useToastStore } from "@/components/ui";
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

  const googleIdToken =
    status === "authenticated" ? session?.idToken ?? null : null;
  const isExchangingGoogle =
    Boolean(googleIdToken) && !error && !getToken();

  useEffect(() => {
    if (!googleIdToken || getToken()) return;

    let cancelled = false;
    loginGoogle(googleIdToken)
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
        void signOut({ redirect: false });
        const msg =
          err instanceof ApiError
            ? err.detail
            : "Google sign-in could not be completed.";
        setError(msg);
      });

    return () => {
      cancelled = true;
    };
  }, [googleIdToken, router, queryClient, pushToast]);

  const activeLoading = loadingMode ?? (isExchangingGoogle ? "google" : null);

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
    <div className="flex min-h-screen flex-col bg-[var(--bg-primary)]">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2.5">
          <OwlMascot mood="happy" size={36} />
          <span className="text-2xl font-black tracking-tight text-[var(--duo-green)]">
            duoclone
          </span>
        </div>
        <div className="flex items-center gap-3 text-xs font-extrabold uppercase tracking-wider text-[var(--text-secondary)]">
          <span className="inline-flex items-center gap-1.5">
            <FlagIcon lang="es" size={18} />
            <span>Spanish</span>
          </span>
          <span className="text-[var(--text-muted)]">•</span>
          <span className="inline-flex items-center gap-1.5">
            <FlagIcon lang="fr" size={18} />
            <span>French</span>
          </span>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center gap-10 px-6 py-8 md:flex-row md:gap-16">
        <div className="flex flex-col items-center">
          <div className="relative flex h-56 w-56 items-center justify-center rounded-full bg-[var(--duo-green-soft)]/70">
            <OwlMascot mood="cheering" size={168} />
          </div>
          <div className="mt-4 flex gap-2">
            <span className="rounded-full border-2 border-[var(--border-color)] bg-[var(--bg-card)] px-3.5 py-1 text-xs font-extrabold text-[var(--text-primary)]">
              🔥 Daily Streaks
            </span>
            <span className="rounded-full border-2 border-[var(--border-color)] bg-[var(--bg-card)] px-3.5 py-1 text-xs font-extrabold text-[var(--text-primary)]">
              🏆 Leagues
            </span>
          </div>
        </div>

        <div className="w-full max-w-sm text-center md:text-left">
          <h1 className="text-3xl font-black leading-tight tracking-tight text-[var(--text-primary)] sm:text-4xl">
            The free, fun, and effective way to learn a language!
          </h1>
          <p className="mt-3 text-sm font-bold text-[var(--text-secondary)]">
            Bite-sized Spanish and French lessons with instant feedback, XP, and
            achievements.
          </p>

          {error ? (
            <div className="mt-4 rounded-2xl border-2 border-[var(--duo-red)] bg-[var(--duo-red-soft)] px-4 py-3 text-left text-sm font-bold text-[var(--duo-red-shadow)]">
              {error}
            </div>
          ) : null}

          <div className="mt-6 flex flex-col gap-3">
            <Button
              variant="primary"
              size="lg"
              fullWidth
              loading={activeLoading === "guest"}
              disabled={activeLoading !== null}
              onClick={() => handleGuest(false)}
            >
              Get Started (Guest)
            </Button>

            <Button
              variant="outline"
              size="lg"
              fullWidth
              loading={activeLoading === "demo"}
              disabled={activeLoading !== null}
              onClick={() => handleGuest(true)}
            >
              Try Demo Learner
            </Button>

            <div className="my-1 flex items-center gap-3">
              <div className="h-px flex-1 bg-[var(--border-color)]" />
              <span className="text-xs font-black uppercase tracking-wider text-[var(--text-muted)]">
                or
              </span>
              <div className="h-px flex-1 bg-[var(--border-color)]" />
            </div>

            <Button
              variant="secondary"
              size="lg"
              fullWidth
              loading={activeLoading === "google"}
              disabled={activeLoading !== null}
              onClick={handleGoogle}
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white">
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" aria-hidden="true">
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
              </span>
              Continue with Google
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
