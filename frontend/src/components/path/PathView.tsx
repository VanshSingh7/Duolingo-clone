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
    const prevEnd =
      idx === 0 ? 0 : acc[idx - 1] + path.units[idx - 1].skills.length;
    acc.push(prevEnd);
    return acc;
  }, []);

  return (
    <div className="flex flex-col gap-10 pb-20">
      {path.units.map((unit, unitIdx) => (
        <section key={unit.id} className="flex flex-col gap-8">
          <UnitHeader unit={unit} />

          <div className="relative flex flex-col items-center gap-8 py-4">
            {unitIdx === 0 ? (
              <div className="pointer-events-none hidden sm:flex flex-col items-center gap-2 absolute right-6 top-16 opacity-95">
                <div className="relative rounded-2xl border-2 border-[var(--border-color)] bg-[var(--bg-card)] px-3.5 py-1.5 text-xs font-black text-[var(--text-primary)] shadow-sm">
                  Let&apos;s learn!
                  <span className="absolute -bottom-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-[var(--border-color)] bg-[var(--bg-card)]" />
                </div>
                <OwlMascot mood="cheering" size={80} />
              </div>
            ) : (
              <div className="pointer-events-none hidden sm:flex flex-col items-center gap-1 absolute left-6 top-16 opacity-95">
                <OwlMascot mood="happy" size={74} />
              </div>
            )}

            {unit.skills.map((skill, skillIdx) => {
              const globalIdx = unitOffsets[unitIdx] + skillIdx;
              const offsetPx = Math.round(Math.sin(globalIdx * 1.15) * 48);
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
