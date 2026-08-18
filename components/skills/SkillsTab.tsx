"use client";

import { motion } from "framer-motion";
import { useContent } from "@/components/providers/ContentProvider";
import { Icon } from "@/components/ui/Icon";

const ease = [0.22, 1, 0.36, 1] as const;

export function SkillsTab() {
  const { skills } = useContent();

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {skills.map((cluster, i) => (
        <motion.div
          key={cluster.name}
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.4, ease, delay: Math.min(i * 0.06, 0.24) }}
          className="rounded-2xl border border-border bg-surface p-5 card-shadow"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl accent-gradient text-accent-contrast">
              <Icon name={cluster.icon} size={19} />
            </span>
            <div>
              <h3 className="text-base font-semibold tracking-tight text-text">{cluster.name}</h3>
              <p className="text-xs text-text-muted">{cluster.description}</p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {cluster.skills.map((skill, j) => (
              <motion.span
                key={skill}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, ease, delay: Math.min(j * 0.03, 0.3) }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-2 px-3 py-1.5 text-sm font-medium text-text transition-colors hover:border-accent/40 hover:text-accent"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-accent/60" />
                {skill}
              </motion.span>
            ))}
          </div>
        </motion.div>
      ))}
    </div>
  );
}
