"use client";

import { useEffect, type ReactNode } from "react";

export interface ModalProps {
  open: boolean;
  onClose?: () => void;
  title?: string;
  children: ReactNode;
  maxWidthClass?: string;
}

export function Modal({
  open,
  onClose,
  title,
  children,
  maxWidthClass = "max-w-md",
}: ModalProps) {
  useEffect(() => {
    if (!open || !onClose) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`w-full ${maxWidthClass} rounded-3xl border-2 border-[var(--border-color)] bg-[var(--bg-card)] p-6 shadow-2xl`}
        onClick={(e) => e.stopPropagation()}
      >
        {title || onClose ? (
          <div className="mb-4 flex items-center justify-between gap-3">
            {title ? (
              <h2 className="text-xl font-extrabold text-[var(--text-primary)]">
                {title}
              </h2>
            ) : (
              <span />
            )}
            {onClose ? (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="flex h-8 w-8 items-center justify-center rounded-full text-lg font-bold text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] cursor-pointer"
              >
                ×
              </button>
            ) : null}
          </div>
        ) : null}
        {children}
      </div>
    </div>
  );
}
