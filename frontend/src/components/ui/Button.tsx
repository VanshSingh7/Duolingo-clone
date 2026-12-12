"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "danger"
  | "gold"
  | "ghost";

export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  loading?: boolean;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--duo-green)] text-white border-b-4 border-[var(--duo-green-shadow)] hover:bg-[var(--duo-green-hover)] active:translate-y-[2px] active:border-b-2",
  secondary:
    "bg-[var(--duo-blue)] text-white border-b-4 border-[var(--duo-blue-shadow)] hover:brightness-105 active:translate-y-[2px] active:border-b-2",
  gold:
    "bg-[var(--duo-gold)] text-[#593a00] border-b-4 border-[var(--duo-gold-shadow)] hover:brightness-105 active:translate-y-[2px] active:border-b-2",
  danger:
    "bg-[var(--duo-red)] text-white border-b-4 border-[var(--duo-red-shadow)] hover:brightness-105 active:translate-y-[2px] active:border-b-2",
  outline:
    "bg-[var(--bg-card)] text-[var(--text-primary)] border-2 border-[var(--border-color)] border-b-4 border-b-[var(--border-strong)] hover:bg-[var(--bg-hover)] active:translate-y-[2px] active:border-b-2",
  ghost:
    "bg-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] border-b-0",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "px-3.5 py-2 text-xs rounded-xl",
  md: "px-5 py-2.5 text-sm rounded-2xl",
  lg: "px-6 py-3.5 text-[15px] rounded-2xl",
};

export function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  loading = false,
  disabled,
  className = "",
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={[
        "inline-flex items-center justify-center gap-2 font-extrabold uppercase tracking-wider transition-all select-none cursor-pointer",
        "disabled:opacity-50 disabled:cursor-not-allowed disabled:active:translate-y-0",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        fullWidth ? "w-full" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    >
      {loading ? (
        <span className="h-4 w-4 rounded-full border-2 border-current border-t-transparent animate-spin" />
      ) : null}
      {children}
    </button>
  );
}
