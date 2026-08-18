"use client";

import { useContent } from "@/components/providers/ContentProvider";

export function ProfileStats() {
  const { profile } = useContent();
  const { projects, products, collaborations, hackathons, yearsBuilding } = profile.stats;

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
      {[
        { value: `${projects}`, label: "Projects" },
        { value: `${products}`, label: "Products Built" },
        { value: `${collaborations}`, label: "Collaborations" },
        { value: `${hackathons}`, label: "Hackathons" },
        { value: `${yearsBuilding} yrs`, label: "Building" },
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
