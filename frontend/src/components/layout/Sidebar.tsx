"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { useQueryClient } from "@tanstack/react-query";
import { clearToken } from "@/lib/auth-token";
import { OwlMascot } from "@/components/ui";

interface NavItem {
  href: string;
  label: string;
  icon: string;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/learn", label: "Learn", icon: "🏠" },
  { href: "/leaderboard", label: "Leaderboards", icon: "🏆" },
  { href: "/shop", label: "Shop", icon: "🛍️" },
  { href: "/friends", label: "Friends", icon: "🫂" },
  { href: "/profile", label: "Profile", icon: "👤" },
  { href: "/settings", label: "Settings", icon: "⚙️" },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();

  async function handleLogout() {
    clearToken();
    queryClient.clear();
    await signOut({ redirect: false });
    router.replace("/login");
  }

  return (
    <>
      <aside className="hidden md:flex md:w-20 lg:w-64 shrink-0 flex-col justify-between border-r-2 border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-6">
        <div>
          <Link
            href="/learn"
            className="mb-8 flex items-center justify-center lg:justify-start gap-2.5 px-3"
          >
            <OwlMascot mood="happy" size={38} />
            <span className="hidden lg:inline text-2xl font-black tracking-tight text-[var(--duo-green)]">
              duoclone
            </span>
          </Link>

          <nav className="flex flex-col gap-2" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={[
                    "flex items-center justify-center lg:justify-start gap-4 rounded-2xl border-2 px-3.5 py-3 text-sm font-extrabold uppercase tracking-wider transition-colors",
                    active
                      ? "border-[var(--duo-blue)] bg-[var(--duo-blue-soft)] text-[var(--duo-blue-shadow)]"
                      : "border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]",
                  ].join(" ")}
                >
                  <span className="text-xl leading-none">{item.icon}</span>
                  <span className="hidden lg:inline">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center justify-center lg:justify-start gap-3 rounded-2xl px-3.5 py-3 text-sm font-extrabold uppercase tracking-wider text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] cursor-pointer"
        >
          <span className="text-lg leading-none">🚪</span>
          <span className="hidden lg:inline">Sign Out</span>
        </button>
      </aside>

      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around border-t-2 border-[var(--border-color)] bg-[var(--bg-card)] py-2 md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 rounded-xl px-3 py-1 text-[11px] font-extrabold uppercase ${
                active
                  ? "text-[var(--duo-blue-shadow)]"
                  : "text-[var(--text-secondary)]"
              }`}
            >
              <span className="text-xl leading-none">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
