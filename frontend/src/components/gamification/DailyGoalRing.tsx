"use client";

export interface DailyGoalRingProps {
  todayXp: number;
  dailyGoalXp: number;
  size?: number;
}

export function DailyGoalRing({
  todayXp,
  dailyGoalXp,
  size = 88,
}: DailyGoalRingProps) {
  const safeGoal = dailyGoalXp > 0 ? dailyGoalXp : 20;
  const ratio = Math.min(1, Math.max(0, todayXp / safeGoal));
  const goalDone = todayXp >= safeGoal;

  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - ratio);

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      aria-label={`Daily goal: ${todayXp} of ${safeGoal} XP`}
    >
      <svg className="h-full w-full -rotate-90" viewBox="0 0 88 88">
        <circle
          cx="44"
          cy="44"
          r={radius}
          fill="none"
          stroke="var(--border-color)"
          strokeWidth="8"
        />
        <circle
          cx="44"
          cy="44"
          r={radius}
          fill="none"
          stroke={goalDone ? "var(--duo-green)" : "var(--duo-gold)"}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-all duration-500 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-base font-black leading-none text-[var(--text-primary)]">
          {todayXp}
        </span>
        <span className="mt-0.5 text-[10px] font-extrabold uppercase text-[var(--text-muted)]">
          /{safeGoal} XP
        </span>
      </div>
    </div>
  );
}
