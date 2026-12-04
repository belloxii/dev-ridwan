"use client";

import { motion } from "framer-motion";
import { useContent } from "@/components/providers/ContentProvider";
import { Icon } from "@/components/ui/Icon";

const ease = [0.22, 1, 0.36, 1] as const;

const KIND_LABEL: Record<string, string> = {
  hackathon: "Hackathon",
  program: "Program",
  award: "Award",
  certification: "Certification",
  community: "Community",
  product: "Product",
  speaking: "Speaking",
};

export function AchievementsWall() {
  const { achievements } = useContent();

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-2 rounded-xl border border-border bg-surface-2 px-4 py-3 text-xs text-text-muted">
        <Icon name="Circle" size={13} className="mt-0.5 shrink-0 text-accent" />
        <p>
          Items marked <span className="font-medium text-text">sample</span> are placeholders. No real awards,
          programs, or certifications are claimed  -  swap these for genuine achievements.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {achievements.map((ach, i) => (
          <motion.div
            key={ach.id}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.4, ease, delay: Math.min(i * 0.05, 0.24) }}
            className="group relative flex gap-4 overflow-hidden rounded-2xl border border-border bg-surface p-5 card-shadow transition-all hover:border-border-strong hover:card-shadow-hover"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <Icon name={ach.icon} size={22} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-text-muted">
                  {KIND_LABEL[ach.kind]}
                </span>
                {ach.sample && (
                  <span className="rounded-full bg-amber/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber">
                    Sample
                  </span>
                )}
              </div>
              <h3 className="mt-1.5 text-base font-semibold tracking-tight text-text">{ach.title}</h3>
              <p className="text-sm text-text-muted">
                {ach.organization} · <span className="text-text-faint">{ach.date}</span>
              </p>
              <p className="mt-2 text-sm leading-relaxed text-text-muted">{ach.description}</p>
              {ach.url && (
                <a
                  href={ach.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                >
                  <Icon name="ExternalLink" size={12} /> View
                </a>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
