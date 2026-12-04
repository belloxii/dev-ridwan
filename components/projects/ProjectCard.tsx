"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import type { Project } from "@/lib/types";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

const STATUS_META: Record<Project["status"], { label: string; tone: string }> = {
  building: { label: "Building", tone: "text-amber bg-amber/10" },
  launched: { label: "Launched", tone: "text-success bg-success-soft" },
  idea: { label: "Idea", tone: "text-text-muted bg-surface-2" },
  exploring: { label: "Exploring", tone: "text-accent bg-accent-soft" },
};

const ease = [0.22, 1, 0.36, 1] as const;

export function ProjectCard({
  project,
  index = 0,
  onOpen,
}: {
  project: Project;
  index?: number;
  onOpen: (slug: string) => void;
}) {
  const status = STATUS_META[project.status];

  return (
    <motion.button
      type="button"
      onClick={() => onOpen(project.slug)}
      aria-label={`Open ${project.name}  -  project details`}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4, ease, delay: Math.min(index * 0.06, 0.3) }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface text-left card-shadow transition-all duration-300 hover:-translate-y-1 hover:border-border-strong hover:card-shadow-hover"
    >
      {/* Cover */}
      <div className="relative aspect-[16/10] w-full overflow-hidden">
        <Image
          src={project.cover}
          alt={project.coverAlt}
          fill
          loading="lazy"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 340px"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className={cn("rounded-full px-2.5 py-1 text-[11px] font-semibold backdrop-blur", status.tone)}>
            {status.label}
          </span>
        </div>
        {project.featured && (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/40 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur">
            <Icon name="Star" size={11} /> Featured
          </span>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-semibold tracking-tight text-text">{project.name}</h3>
          <span className="text-xs text-text-faint">{project.date}</span>
        </div>
        <p className="mt-1 line-clamp-2 flex-1 text-sm text-text-muted">{project.tagline}</p>

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {project.category.slice(0, 3).map((c) => (
            <span key={c} className="rounded-md bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-text-muted">
              {c}
            </span>
          ))}
        </div>

        <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-accent">
          View details
          <Icon name="ArrowRight" size={14} className="transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </motion.button>
  );
}
