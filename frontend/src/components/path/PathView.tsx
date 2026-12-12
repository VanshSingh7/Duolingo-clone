"use client";

import { SkillNode } from "@/components/path/SkillNode";
import { UnitHeader } from "@/components/path/UnitHeader";
import type { CoursePathResponse } from "@/lib/types";

export function PathView({ path }: { path: CoursePathResponse }) {
  const firstAvailableId =
    path.units
      .flatMap((u) => u.skills)
      .find((s) => s.state === "available")?.id ?? null;

  let globalIndex = 0;

  return (
    <div className="flex flex-col gap-10 pb-12">
      {path.units.map((unit) => (
        <section key={unit.id} className="flex flex-col gap-8">
          <UnitHeader unit={unit} />

          <div className="flex flex-col items-center gap-7 py-2">
            {unit.skills.map((skill) => {
              const offsetPx = Math.round(Math.sin(globalIndex * 1.15) * 64);
              globalIndex += 1;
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
