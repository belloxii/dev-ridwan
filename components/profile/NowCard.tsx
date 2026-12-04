"use client";

import { useContent } from "@/components/providers/ContentProvider";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

/** The dynamic "Now" card  -  what I'm currently doing, right at the top. */
export function NowCard({ className }: { className?: string }) {
  const { profile } = useContent();

  return (
    <div
      className={cn(
        "rounded-2xl border border-border bg-surface p-4 card-shadow",
        className,
      )}
    >
      <div className="flex items-center gap-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent-soft text-accent">
          <Icon name="Zap" size={15} />
        </span>
        <h2 className="text-sm font-semibold tracking-tight text-text">Now</h2>
        <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-success-soft px-2.5 py-0.5 text-[11px] font-medium text-success">
          <span className="h-1.5 w-1.5 rounded-full bg-success live-dot" />
          Live
        </span>
      </div>

      <ul className="mt-3 space-y-2.5">
        {profile.now.map((item) => (
          <li key={item.label} className="flex items-start gap-2.5">
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-surface-2 text-text-muted">
              <Icon name={item.icon} size={13} />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-text-faint">
                {item.label}
              </p>
              <p className="truncate text-[13px] font-medium text-text">{item.value}</p>
              {item.detail && (
                <p className="truncate text-xs text-text-muted">{item.detail}</p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
