import type { ToastItem } from "@/components/ui";
import type { AchievementOut } from "@/lib/types";

export const ACHIEVEMENT_ICONS: Record<string, string> = {
  footprints: "👣",
  zap: "⚡",
  flame: "🔥",
  sparkles: "✨",
  trophy: "🏆",
};

export function getAchievementEmoji(icon: string): string {
  return ACHIEVEMENT_ICONS[icon] ?? "🏆";
}

export function showAchievementToasts(
  achievements: AchievementOut[],
  pushToast: (toast: Omit<ToastItem, "id">, durationMs?: number) => void
): void {
  achievements.forEach((ach, idx) => {
    setTimeout(() => {
      pushToast(
        {
          title: `Achievement Unlocked: ${ach.title}`,
          description: ach.description,
          icon: getAchievementEmoji(ach.icon),
          variant: "warning",
        },
        5500
      );
    }, idx * 350);
  });
}
