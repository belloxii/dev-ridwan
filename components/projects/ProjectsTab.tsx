"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { ProjectCategory } from "@/lib/types";
import { useContent } from "@/components/providers/ContentProvider";
import { ProjectCard } from "./ProjectCard";
import { cn } from "@/lib/cn";

type Filter = "All" | "Products" | "Web Apps" | "AI" | "Web3" | "Experiments";

const FILTERS: { key: Filter; match?: ProjectCategory }[] = [
  { key: "All" },
  { key: "Products", match: "Product" },
  { key: "Web Apps", match: "Web App" },
  { key: "AI", match: "AI" },
  { key: "Web3", match: "Web3" },
  { key: "Experiments", match: "Experiment" },
];

export function ProjectsTab({ onOpenProject }: { onOpenProject: (slug: string) => void }) {
  const { projects } = useContent();
  const [filter, setFilter] = useState<Filter>("All");

  const filtered = useMemo(() => {
    const def = FILTERS.find((f) => f.key === filter);
    if (!def?.match) return projects;
    return projects.filter((p) => p.category.includes(def.match!));
  }, [filter, projects]);

  return (
    <div className="space-y-5">
      {/* Filters */}
      <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {FILTERS.map((f) => {
          const active = f.key === filter;
          return (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              aria-pressed={active}
              className={cn(
                "shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-all",
                active
                  ? "border-transparent accent-gradient text-accent-contrast"
                  : "border-border bg-surface text-text-muted hover:border-border-strong hover:text-text",
              )}
            >
              {f.key}
            </button>
          );
        })}
      </div>

      {/* Grid */}
      <motion.div layout className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <AnimatePresence mode="popLayout">
          {filtered.map((project, i) => (
            <ProjectCard key={project.slug} project={project} index={i} onOpen={onOpenProject} />
          ))}
        </AnimatePresence>
      </motion.div>

      {filtered.length === 0 && (
        <p className="py-10 text-center text-sm text-text-faint">No projects in this category yet.</p>
      )}
    </div>
  );
}
