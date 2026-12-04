"use client";

import { useContent } from "@/components/providers/ContentProvider";

export function ProfileStats() {
  const { profile } = useContent();
  const { projects, products, yearsBuilding } = profile.stats;

  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
      {[
        { value: `${projects}`, label: "Featured projects" },
        { value: `${products}`, label: "Products & platforms" },
        { value: `${yearsBuilding} yrs`, label: "Technology experience" },
      ].map((s) => (
        <div
          key={s.label}
          className="flex flex-col items-center rounded-2xl border border-border bg-surface py-4 text-center card-shadow"
        >
          <span className="text-2xl font-bold tracking-tight text-text">{s.value}</span>
          <span className="mt-1 text-xs font-medium text-text-muted">{s.label}</span>
        </div>
      ))}
    </div>
  );
}
