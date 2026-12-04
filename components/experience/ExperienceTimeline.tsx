"use client";

import { motion } from "framer-motion";
import { useContent } from "@/components/providers/ContentProvider";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

const ease = [0.22, 1, 0.36, 1] as const;

const TYPE_ICON: Record<string, string> = {
  work: "Briefcase",
  community: "Users",
  learning: "GraduationCap",
  personal: "Hammer",
};

export function ExperienceTimeline({ onOpenProject }: { onOpenProject?: (slug: string) => void }) {
  const { experience, getProject } = useContent();

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-2 rounded-xl border border-border bg-surface-2 px-4 py-3 text-xs text-text-muted">
        <Icon name="Circle" size={13} className="mt-0.5 shrink-0 text-accent" />
        <p>
          Entries marked <span className="font-medium text-text">sample</span> are placeholders  -  replace them
          with your real roles. No companies or titles here are claimed as real employment.
        </p>
      </div>

      <ol className="space-y-4">
        {experience.map((entry, i) => {
          const project = entry.projectSlug ? getProject(entry.projectSlug) : undefined;
          return (
            <motion.li
              key={entry.organization + entry.role}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.4, ease, delay: Math.min(i * 0.06, 0.3) }}
              className="rounded-2xl border border-border bg-surface p-5 card-shadow"
            >
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <Icon name={TYPE_ICON[entry.type] ?? "Briefcase"} size={19} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-semibold tracking-tight text-text">{entry.role}</h3>
                    {entry.sample && (
                      <span className="rounded-full bg-amber/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber">
                        Sample
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-text-muted">
                    <span className="font-medium text-text">{entry.organization}</span>
                    <span aria-hidden className="text-text-faint">·</span>
                    <span className="text-text-faint">{entry.period}</span>
                  </div>
                </div>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-text-muted">{entry.description}</p>

              {entry.achievements.length > 0 && (
                <ul className="mt-3 space-y-1.5">
                  {entry.achievements.map((a, j) => (
                    <li key={j} className="flex items-start gap-2 text-sm text-text-muted">
                      <Icon name="CheckCircle2" size={15} className="mt-0.5 shrink-0 text-success" />
                      <span>{a}</span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                {entry.skills.map((s) => (
                  <span key={s} className="rounded-md bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-text-muted">
                    {s}
                  </span>
                ))}
                {project && onOpenProject && (
                  <button
                    type="button"
                    onClick={() => onOpenProject(project.slug)}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium text-accent",
                      "hover:bg-accent-soft",
                    )}
                  >
                    <Icon name="FolderKanban" size={12} />
                    {project.name}
                  </button>
                )}
              </div>
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
}
