"use client";

import { create } from "zustand";

export type ToastVariant = "success" | "info" | "warning" | "error";

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  icon?: string;
  variant?: ToastVariant;
}

interface ToastState {
  toasts: ToastItem[];
  push: (toast: Omit<ToastItem, "id">, durationMs?: number) => void;
  dismiss: (id: string) => void;
}

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  push: (toast, durationMs = 4000) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    set((state) => ({ toasts: [...state.toasts, { ...toast, id }] }));
    if (durationMs > 0) {
      setTimeout(() => {
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        }));
      }, durationMs);
    }
  },
  dismiss: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}));

const VARIANT_STYLES: Record<ToastVariant, string> = {
  success: "border-[var(--duo-green)] bg-[var(--duo-green-soft)] text-[var(--text-primary)]",
  info: "border-[var(--duo-blue)] bg-[var(--duo-blue-soft)] text-[var(--text-primary)]",
  warning: "border-[var(--duo-gold)] bg-[var(--bg-card)] text-[var(--text-primary)]",
  error: "border-[var(--duo-red)] bg-[var(--duo-red-soft)] text-[var(--text-primary)]",
};

export function ToastContainer() {
  const { toasts, dismiss } = useToastStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed right-4 top-4 z-50 flex w-full max-w-sm flex-col gap-2.5 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto flex items-start gap-3 rounded-2xl border-2 p-3.5 shadow-lg transition-all ${
            VARIANT_STYLES[t.variant ?? "info"]
          }`}
        >
          {t.icon ? <span className="text-xl leading-none">{t.icon}</span> : null}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-extrabold">{t.title}</p>
            {t.description ? (
              <p className="mt-0.5 text-xs font-semibold text-[var(--text-secondary)]">
                {t.description}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => dismiss(t.id)}
            aria-label="Dismiss notification"
            className="text-sm font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
