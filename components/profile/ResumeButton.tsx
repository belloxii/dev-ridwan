"use client";

import { useContent } from "@/components/providers/ContentProvider";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

/**
 * Link to the résumé  -  or nothing at all.
 *
 * Renders `null` until a résumé has actually been added in `/me`. A visible
 * "Resume" button that leads to a 404 is worse than no button, so the absence
 * of `resumeUrl` is treated as "there isn't one yet" rather than an error state.
 */
export function ResumeButton({ className, full = false }: { className?: string; full?: boolean }) {
  const { profile } = useContent();
  const url = profile.resumeUrl?.trim();
  if (!url) return null;

  const label = profile.resumeLabel?.trim() || "Resume";

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${label} (opens in a new tab)`}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-full border border-border bg-surface px-4 py-2.5 text-sm font-medium text-text transition-colors hover:bg-surface-2 sm:py-2",
        full && "w-full",
        className,
      )}
    >
      <Icon name="FileText" size={15} /> {label}
    </a>
  );
}
