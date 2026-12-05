"use client";

import { useEffect, useRef } from "react";
import { tabs } from "@/data/tabs";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

export function ProfileTabs({
  active,
  onChange,
}: {
  active: string;
  onChange: (id: string) => void;
}) {
  const listRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const previousActive = useRef<string | null>(null);

  // Keep the active tab visible horizontally without scrollIntoView moving
  // the whole document. When the selected section changes, bring the sticky
  // tab bar back below the fixed 64px site header.
  useEffect(() => {
    const list = listRef.current;
    const el = list?.querySelector<HTMLElement>(`[data-tab="${active}"]`);
    if (list && el) {
      const targetLeft = el.offsetLeft - (list.clientWidth - el.clientWidth) / 2;
      list.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
    }

    if (previousActive.current !== null && previousActive.current !== active) {
      const root = rootRef.current;
      if (root) {
        const top = root.getBoundingClientRect().top + window.scrollY - 64;
        window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
      }
    }
    previousActive.current = active;
  }, [active]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const idx = tabs.findIndex((t) => t.id === active);
    if (e.key === "ArrowRight") {
      e.preventDefault();
      onChange(tabs[(idx + 1) % tabs.length].id);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      onChange(tabs[(idx - 1 + tabs.length) % tabs.length].id);
    }
  };

  return (
    <div ref={rootRef} id="profile-tabs" className="sticky top-16 z-30 -mx-4 border-b border-border bg-bg/85 px-4 backdrop-blur-md sm:mx-0 sm:rounded-2xl sm:border sm:px-2">
      <div
        ref={listRef}
        role="tablist"
        aria-label="Profile sections"
        onKeyDown={onKeyDown}
        className="no-scrollbar flex gap-1 overflow-x-auto py-2"
      >
        {tabs.map((tab) => {
          const isActive = tab.id === active;
          return (
            <button
              key={tab.id}
              data-tab={tab.id}
              role="tab"
              aria-selected={isActive}
              aria-controls={`panel-${tab.id}`}
              id={`tab-${tab.id}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => onChange(tab.id)}
              className={cn(
                "relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium transition-colors sm:px-4",
                isActive ? "text-accent" : "text-text-muted hover:text-text",
              )}
            >
              <Icon name={tab.icon} size={16} strokeWidth={isActive ? 2.4 : 2} />
              {tab.label}
              {isActive && (
                <span className="absolute inset-0 -z-10 rounded-full bg-accent-soft" aria-hidden />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
