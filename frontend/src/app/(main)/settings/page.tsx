"use client";

import { useIsClient } from "@/lib/auth-token";
import { usePreferencesStore } from "@/stores/preferencesStore";

interface ToggleRowProps {
  label: string;
  description: string;
  checked: boolean;
  onToggle: () => void;
}

function ToggleRow({ label, description, checked, onToggle }: ToggleRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <div>
        <p className="text-sm font-black text-[var(--text-primary)]">{label}</p>
        <p className="text-xs font-semibold text-[var(--text-secondary)]">
          {description}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onToggle}
        className={[
          "relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border-2 transition-colors cursor-pointer",
          checked
            ? "border-[var(--duo-green)] bg-[var(--duo-green)]"
            : "border-[var(--border-strong)] bg-[var(--bg-secondary)]",
        ].join(" ")}
      >
        <span
          className={[
            "inline-block h-5 w-5 rounded-full bg-white shadow transition-transform",
            checked ? "translate-x-5" : "translate-x-0.5",
          ].join(" ")}
        />
      </button>
    </div>
  );
}

const COMING_SOON_ITEMS = [
  {
    title: "Daily XP Goal Selector",
    description: "Customize your daily target between 10 and 50 XP.",
  },
  {
    title: "Study Reminders",
    description: "Optional browser notifications to protect your streak.",
  },
  {
    title: "Account & Data Export",
    description: "Download your lesson history and vocabulary mastery.",
  },
];

export default function SettingsPage() {
  const isClient = useIsClient();
  const { darkMode, soundEnabled, toggleDarkMode, toggleSoundEnabled } =
    usePreferencesStore();

  return (
    <div className="flex flex-col gap-6 pb-8">
      <div>
        <h1 className="text-2xl font-black text-[var(--text-primary)]">
          Settings
        </h1>
        <p className="mt-1 text-sm font-semibold text-[var(--text-secondary)]">
          Customize your learning experience.
        </p>
      </div>

      <section className="divide-y divide-[var(--border-color)] rounded-3xl border-2 border-[var(--border-color)] bg-[var(--bg-card)] px-6 py-2">
        <ToggleRow
          label="Dark Mode"
          description="Switch between crisp daylight and low-light midnight themes."
          checked={isClient && darkMode}
          onToggle={toggleDarkMode}
        />
        <ToggleRow
          label="Sound & Speech"
          description="Enable spoken pronunciation prompts during lessons."
          checked={isClient ? soundEnabled : true}
          onToggle={toggleSoundEnabled}
        />
      </section>

      <section className="rounded-3xl border-2 border-[var(--border-color)] bg-[var(--bg-card)] p-6">
        <h2 className="mb-3 text-base font-black text-[var(--text-primary)]">
          More Features
        </h2>
        <div className="flex flex-col gap-3">
          {COMING_SOON_ITEMS.map((item) => (
            <div
              key={item.title}
              className="flex items-center justify-between gap-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-4 py-3"
            >
              <div>
                <p className="text-sm font-extrabold text-[var(--text-primary)]">
                  {item.title}
                </p>
                <p className="text-xs font-semibold text-[var(--text-secondary)]">
                  {item.description}
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-[var(--duo-blue-soft)] px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-[var(--duo-blue-shadow)]">
                Coming Soon
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
