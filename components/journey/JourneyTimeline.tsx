"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { useContent } from "@/components/providers/ContentProvider";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

const ease = [0.22, 1, 0.36, 1] as const;

export function JourneyTimeline({ onOpenProject }: { onOpenProject?: (slug: string) => void }) {
  const { journey, getProject } = useContent();

  return (
    <div className="relative">
      {/* Vertical line */}
      <div
        className="absolute left-[19px] top-2 bottom-2 w-px bg-gradient-to-b from-accent/60 via-border to-transparent sm:left-[27px]"
        aria-hidden
      />

      <ol className="space-y-5">
        {journey.map((milestone, i) => {
          const project = milestone.projectSlug ? getProject(milestone.projectSlug) : undefined;
          return (
            <motion.li
              key={milestone.year + milestone.title}
              initial={{ opacity: 0, x: -12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.45, ease, delay: Math.min(i * 0.08, 0.4) }}
              className="relative pl-12 sm:pl-16"
            >
              {/* Node */}
              <span
                className={cn(
                  "absolute left-0 top-1 flex h-10 w-10 items-center justify-center rounded-full border-2 sm:h-14 sm:w-14",
                  milestone.current
                    ? "border-accent bg-accent-soft text-accent"
                    : "border-border bg-surface text-text-muted",
                )}
              >
                {milestone.current ? (
                  <span className="h-2.5 w-2.5 rounded-full bg-accent live-dot" />
                ) : (
                  <Icon name="Circle" size={14} className="fill-current" />
                )}
              </span>

              <div
                className={cn(
                  "rounded-2xl border bg-surface p-4 card-shadow sm:p-5",
                  milestone.current ? "border-accent/30" : "border-border",
                )}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-xs font-bold",
                      milestone.current ? "accent-gradient text-accent-contrast" : "bg-surface-2 text-text",
                    )}
                  >
                    {milestone.year}
                  </span>
                  {milestone.current && (
                    <span className="text-xs font-medium text-accent">Now</span>
                  )}
                </div>

                <h3 className="mt-2 text-base font-semibold tracking-tight text-text">{milestone.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-text-muted">{milestone.description}</p>

                {milestone.image && (
                  <div className="relative mt-3 aspect-[16/9] overflow-hidden rounded-xl border border-border">
                    <Image
                      src={milestone.image}
                      alt={milestone.imageAlt ?? ""}
                      fill
                      loading="lazy"
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 560px"
                    />
                  </div>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {milestone.tags.map((t) => (
                    <span key={t} className="rounded-md bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-text-muted">
                      {t}
                    </span>
                  ))}
                  {project && onOpenProject && (
                    <button
                      type="button"
                      onClick={() => onOpenProject(project.slug)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                    >
                      <Icon name="FolderKanban" size={12} />
                      {project.name}
                    </button>
                  )}
                </div>
              </div>
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
}
