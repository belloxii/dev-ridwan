"use client";

import { useState } from "react";

import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

export interface ListEditorProps<T> {
  /** Plural noun for the collection, used in the add button and empty state. */
  noun: string;
  items: T[];
  onChange: (items: T[]) => void;
  /** Builds a new, empty entry. Called on "Add". */
  create: () => T;
  /** Collapsed-row heading. */
  title: (item: T, index: number) => string;
  /** Optional second line on the collapsed row. */
  subtitle?: (item: T, index: number) => string | undefined;
  /** The expanded row's fields. `patch` merges a partial into that entry. */
  children: (item: T, patch: (changes: Partial<T>) => void, index: number) => React.ReactNode;
  /** Index to expand initially; `null` (default) starts fully collapsed. */
  initialOpen?: number | null;
}

/**
 * One array editor for every list in the site: add, remove, reorder, collapse.
 *
 * Rows collapse by default because several domains have long entries and a page
 * of thirty expanded forms is unusable. Reordering matters as much as editing  - 
 * these arrays render in order, so this is how the owner controls what appears
 * first.
 *
 * Removal is two-step. Entries hold typed prose that no undo would bring back.
 */
export function ListEditor<T>({
  noun,
  items,
  onChange,
  create,
  title,
  subtitle,
  children,
  initialOpen = null,
}: ListEditorProps<T>) {
  const [open, setOpen] = useState<number | null>(initialOpen);
  const [confirming, setConfirming] = useState<number | null>(null);

  const patchAt = (index: number) => (changes: Partial<T>) =>
    onChange(items.map((item, i) => (i === index ? { ...item, ...changes } : item)));

  const add = () => {
    onChange([...items, create()]);
    setOpen(items.length);
    setConfirming(null);
  };

  const remove = (index: number) => {
    onChange(items.filter((_, i) => i !== index));
    // Keep the expanded row pointing at the same entry it was before.
    setOpen((current) => (current === null || current === index ? null : current > index ? current - 1 : current));
    setConfirming(null);
  };

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
    setOpen((current) => (current === index ? target : current === target ? index : current));
  };

  return (
    <div className="space-y-2">
      {items.length === 0 && (
        <p className="rounded-xl border border-dashed border-border bg-surface-2 px-4 py-6 text-center text-sm text-text-faint">
          No {noun} yet.
        </p>
      )}

      {items.map((item, index) => {
        const expanded = open === index;
        const heading = title(item, index) || `Untitled ${singular(noun)}`;
        const sub = subtitle?.(item, index);

        return (
          <div
            key={index}
            className={cn(
              "overflow-hidden rounded-xl border bg-surface transition-colors",
              expanded ? "border-accent/40" : "border-border",
            )}
          >
            <div className="flex items-center gap-1 px-2 py-2">
              <button
                type="button"
                onClick={() => setOpen(expanded ? null : index)}
                aria-expanded={expanded}
                className="flex min-w-0 flex-1 items-center gap-2 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-surface-2"
              >
                <Icon
                  name="ChevronRight"
                  size={15}
                  className={cn(
                    "shrink-0 text-text-faint transition-transform",
                    expanded && "rotate-90",
                  )}
                />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-text">{heading}</span>
                  {sub && <span className="block truncate text-xs text-text-faint">{sub}</span>}
                </span>
              </button>

              <div className="flex shrink-0 items-center">
                <IconButton
                  label={`Move ${heading} up`}
                  icon="ArrowLeft"
                  rotate
                  disabled={index === 0}
                  onClick={() => move(index, -1)}
                />
                <IconButton
                  label={`Move ${heading} down`}
                  icon="ArrowRight"
                  rotate
                  disabled={index === items.length - 1}
                  onClick={() => move(index, 1)}
                />
                {confirming === index ? (
                  <span className="flex items-center gap-1 pl-1">
                    <button
                      type="button"
                      onClick={() => remove(index)}
                      className="rounded-lg bg-rose/10 px-2 py-1 text-xs font-semibold text-rose"
                    >
                      Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirming(null)}
                      className="rounded-lg px-2 py-1 text-xs font-medium text-text-muted hover:text-text"
                    >
                      Cancel
                    </button>
                  </span>
                ) : (
                  <IconButton
                    label={`Remove ${heading}`}
                    icon="X"
                    onClick={() => setConfirming(index)}
                  />
                )}
              </div>
            </div>

            {expanded && (
              <div className="space-y-4 border-t border-border bg-surface-2/40 p-4">
                {children(item, patchAt(index), index)}
              </div>
            )}
          </div>
        );
      })}

      <button
        type="button"
        onClick={add}
        className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-border-strong px-4 py-2 text-sm font-medium text-text-muted transition-colors hover:border-accent/50 hover:text-accent"
      >
        <Icon name="Sparkles" size={14} />
        Add {singular(noun)}
      </button>
    </div>
  );
}

/**
 * `"entries"` → `"entry"`, `"projects"` → `"project"`.
 *
 * Every noun passed to this component is authored in this repo, so this covers
 * the two rules those nouns actually use instead of pretending to be a
 * pluralization library. Naive `replace(/s$/, "")` alone reads "Add entrie".
 */
function singular(noun: string) {
  return noun.endsWith("ies") ? `${noun.slice(0, -3)}y` : noun.replace(/s$/, "");
}

function IconButton({
  label,
  icon,
  onClick,
  disabled,
  rotate,
}: {
  label: string;
  icon: string;
  onClick: () => void;
  disabled?: boolean;
  /** Arrows are horizontal in the icon set; the list needs them vertical. */
  rotate?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-text-faint transition-colors hover:bg-surface-2 hover:text-text disabled:pointer-events-none disabled:opacity-30"
    >
      <Icon name={icon} size={15} className={rotate ? "rotate-90" : undefined} />
    </button>
  );
}
