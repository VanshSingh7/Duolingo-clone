"use client";

import { useState } from "react";
import { Modal } from "@/components/ui";
import type { UnitPathItem } from "@/lib/types";

export function UnitHeader({ unit }: { unit: UnitPathItem }) {
  const [guideOpen, setGuideOpen] = useState(false);
  const doneCount = unit.skills.filter((s) => s.state === "done").length;

  return (
    <>
      <div
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl border-b-4 px-6 py-5 text-white"
        style={{
          backgroundColor: unit.color || "#58CC02",
          borderBottomColor: `color-mix(in srgb, ${unit.color || "#58CC02"} 68%, black)`,
        }}
      >
        <div>
          <div className="flex items-center gap-2">
            <p className="text-xs font-black uppercase tracking-widest text-white/85">
              Unit {unit.position}
            </p>
            <span className="rounded-full bg-black/15 px-2 py-0.5 text-[10px] font-black uppercase">
              {doneCount}/{unit.skills.length} Skills
            </span>
          </div>
          <h2 className="mt-1 text-xl font-black tracking-tight sm:text-2xl">
            {unit.title}
          </h2>
          {unit.description ? (
            <p className="mt-0.5 text-sm font-bold text-white/90">
              {unit.description}
            </p>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => setGuideOpen(true)}
          className="self-start sm:self-center shrink-0 inline-flex items-center gap-2 rounded-2xl border-2 border-white/30 border-b-4 bg-black/10 px-4 py-2 text-xs font-black uppercase tracking-wider text-white hover:bg-black/20 cursor-pointer"
        >
          <span>📖</span>
          <span>Guidebook</span>
        </button>
      </div>

      <Modal
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        title={`Unit ${unit.position}: ${unit.title}`}
      >
        <p className="text-sm font-bold text-[var(--text-secondary)]">
          {unit.description}
        </p>
        <div className="mt-4 flex flex-col gap-2.5">
          {unit.skills.map((skill) => (
            <div
              key={skill.id}
              className="flex items-center justify-between rounded-2xl border-2 border-[var(--border-color)] bg-[var(--bg-secondary)] px-4 py-3"
            >
              <div>
                <p className="text-sm font-black text-[var(--text-primary)]">
                  {skill.title}
                </p>
                <p className="text-xs font-bold text-[var(--text-muted)]">
                  {skill.levels_count} interactive levels • 5 exercises each
                </p>
              </div>
              <span className="text-xs font-black text-[var(--duo-gold-shadow)]">
                👑 {skill.crowns}/{skill.levels_count}
              </span>
            </div>
          ))}
        </div>
      </Modal>
    </>
  );
}
