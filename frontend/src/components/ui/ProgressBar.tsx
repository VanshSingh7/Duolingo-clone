export interface ProgressBarProps {
  value: number;
  max?: number;
  color?: string;
  heightClass?: string;
  className?: string;
  label?: string;
}

export function ProgressBar({
  value,
  max = 100,
  color = "var(--duo-green)",
  heightClass = "h-4",
  className = "",
  label,
}: ProgressBarProps) {
  const safeMax = max > 0 ? max : 100;
  const pct = Math.max(0, Math.min(100, Math.round((value / safeMax) * 100)));

  return (
    <div
      role="progressbar"
      aria-label={label ?? "Progress"}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={value}
      className={`w-full overflow-hidden rounded-full bg-[var(--border-color)] ${heightClass} ${className}`}
    >
      <div
        className="relative h-full rounded-full transition-all duration-300 ease-out"
        style={{ width: `${pct}%`, backgroundColor: color }}
      >
        {pct > 8 ? (
          <div className="mx-2 mt-1 h-1 rounded-full bg-white/30" />
        ) : null}
      </div>
    </div>
  );
}
