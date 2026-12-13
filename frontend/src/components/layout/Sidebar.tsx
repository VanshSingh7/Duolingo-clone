"use client";

import { useQueryClient } from "@tanstack/react-query";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { OwlMascot } from "@/components/ui";
import { clearToken } from "@/lib/auth-token";

interface NavItem {
  href: string;
  label: string;
  mobile?: boolean;
  icon: ReactNode;
}

const NAV_ITEMS: NavItem[] = [
  {
    href: "/learn",
    label: "Learn",
    mobile: true,
    icon: (
      <svg width="26" height="26" viewBox="0 0 32 32" fill="none">
        <path
          d="M16 4L4 14.5V27C4 28.1 4.9 29 6 29H12.5V20.5H19.5V29H26C27.1 29 28 28.1 28 27V14.5L16 4Z"
          fill="#58CC02"
        />
        <path d="M16 4L4 14.5H28L16 4Z" fill="#FF4B4B" />
      </svg>
    ),
  },
  {
    href: "/leaderboard",
    label: "Leaderboards",
    mobile: true,
    icon: (
      <svg width="26" height="26" viewBox="0 0 32 32" fill="none">
        <path
          d="M16 3L27 7V15.5C27 22.2 22.3 27.6 16 29.5C9.7 27.6 5 22.2 5 15.5V7L16 3Z"
          fill="#FFC800"
        />
        <path
          d="M16 7.5L18.4 12.4L23.8 13.2L19.9 17L20.8 22.4L16 19.9L11.2 22.4L12.1 17L8.2 13.2L13.6 12.4L16 7.5Z"
          fill="#FFF3B0"
        />
      </svg>
    ),
  },
  {
    href: "/shop",
    label: "Shop",
    icon: (
      <svg width="26" height="26" viewBox="0 0 32 32" fill="none">
        <path d="M6 12H26L23 27H9L6 12Z" fill="#1CB0F6" />
        <path d="M4 12L9 6H23L28 12H4Z" fill="#84D8FF" />
        <circle cx="16" cy="19" r="3.5" fill="#FFFFFF" />
      </svg>
    ),
  },
  {
    href: "/friends",
    label: "Friends",
    icon: (
      <svg width="26" height="26" viewBox="0 0 32 32" fill="none">
        <circle cx="12" cy="11" r="4.5" fill="#CE82FF" />
        <circle cx="21" cy="12" r="3.8" fill="#1CB0F6" />
        <path
          d="M4.5 25.5C4.5 21 8 18 12 18C16 18 19.5 21 19.5 25.5"
          fill="#CE82FF"
        />
        <path
          d="M17.5 25.5C17.5 21.8 19.8 19.2 22.5 19.2C25.2 19.2 27.5 21.8 27.5 25.5"
          fill="#1CB0F6"
        />
      </svg>
    ),
  },
  {
    href: "/profile",
    label: "Profile",
    mobile: true,
    icon: (
      <svg width="26" height="26" viewBox="0 0 32 32" fill="none">
        <circle cx="16" cy="11.5" r="5.5" fill="#FF9600" />
        <path
          d="M6.5 27C6.5 21.5 10.7 18.5 16 18.5C21.3 18.5 25.5 21.5 25.5 27Z"
          fill="#FFC800"
        />
      </svg>
    ),
  },
  {
    href: "/settings",
    label: "Settings",
    mobile: true,
    icon: (
      <svg width="26" height="26" viewBox="0 0 32 32" fill="none">
        <circle cx="16" cy="16" r="10" fill="#AFAFAF" />
        <circle cx="16" cy="16" r="4.5" fill="#FFFFFF" />
      </svg>
    ),
  },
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
      <aside className="hidden md:sticky md:top-0 md:flex md:h-screen md:w-20 lg:w-64 shrink-0 flex-col justify-between overflow-y-auto border-r-2 border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-6">
        <div>
          <Link
            href="/learn"
            className="mb-7 flex items-center justify-center lg:justify-start gap-2.5 px-3"
          >
            <OwlMascot mood="happy" size={38} />
            <span className="hidden lg:inline text-[26px] font-black tracking-tight text-[var(--duo-green)]">
              duoclone
            </span>
          </Link>

          <nav className="flex flex-col gap-1.5" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={[
                    "flex items-center justify-center lg:justify-start gap-4 rounded-2xl border-2 px-3.5 py-2.5 text-[13px] font-black uppercase tracking-wider transition-colors",
                    active
                      ? "border-[var(--duo-blue-border)] bg-[var(--duo-blue-soft)] text-[var(--duo-blue-text)]"
                      : "border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]",
                  ].join(" ")}
                >
                  <span className="shrink-0">{item.icon}</span>
                  <span className="hidden lg:inline">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center justify-center lg:justify-start gap-3 rounded-2xl border-2 border-transparent px-3.5 py-2.5 text-[13px] font-black uppercase tracking-wider text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] cursor-pointer"
        >
          <span className="flex h-[26px] w-[26px] items-center justify-center text-lg">
            🚪
          </span>
          <span className="hidden lg:inline">Sign Out</span>
        </button>
      </aside>

      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around border-t-2 border-[var(--border-color)] bg-[var(--bg-card)]/95 px-2 py-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] backdrop-blur-sm md:hidden"
      >
        {NAV_ITEMS.filter((item) => item.mobile).map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex min-w-[64px] flex-col items-center gap-0.5 rounded-xl border-2 px-2.5 py-1 text-[10px] font-black uppercase ${
                active
                  ? "border-[var(--duo-blue-border)] bg-[var(--duo-blue-soft)] text-[var(--duo-blue-text)]"
                  : "border-transparent text-[var(--text-secondary)]"
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
