"use client";

import { SkillNode } from "@/components/path/SkillNode";
import { UnitHeader } from "@/components/path/UnitHeader";
import { OwlMascot } from "@/components/ui";
import type { CoursePathResponse } from "@/lib/types";

export function PathView({ path }: { path: CoursePathResponse }) {
  const firstAvailableId =
    path.units
      .flatMap((u) => u.skills)
      .find((s) => s.state === "available")?.id ?? null;

  const unitOffsets = path.units.reduce<number[]>((acc, unit, idx) => {
    const prevEnd = idx === 0 ? 0 : acc[idx - 1] + path.units[idx - 1].skills.length;
    acc.push(prevEnd);
    return acc;
  }, []);

  return (
    <div className="flex flex-col gap-10 pb-12">
      {path.units.map((unit, unitIdx) => (
        <section key={unit.id} className="flex flex-col gap-8">
          <UnitHeader unit={unit} />

          <div className="relative flex flex-col items-center gap-7 py-2">
            {unitIdx === 0 ? (
              <div className="hidden sm:flex flex-col items-center gap-1 self-end mr-6 -mb-14 opacity-95">
                <OwlMascot mood="cheering" size={72} />
                <span className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] px-2.5 py-0.5 text-[11px] font-extrabold text-[var(--text-secondary)]">
                  Keep going!
                </span>
              </div>
            ) : null}
            {unit.skills.map((skill, skillIdx) => {
              const globalIdx = unitOffsets[unitIdx] + skillIdx;
              const offsetPx = Math.round(Math.sin(globalIdx * 1.15) * 64);
              return (
                <SkillNode
                  key={skill.id}
                  skill={skill}
                  unitColor={unit.color}
                  isCurrent={skill.id === firstAvailableId}
                  offsetPx={offsetPx}
                />
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
