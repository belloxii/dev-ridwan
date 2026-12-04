"use client";

import { ICON_NAMES, Icon, isKnownIcon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

import { FieldShell, inputClass, useFieldId } from "./FieldShell";

export interface IconFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  className?: string;
}

/**
 * A lucide icon name, with the rendered icon next to it.
 *
 * Only the names bundled in `components/ui/Icon.tsx` work  -  anything else falls
 * back to a dot on the live site, so an unknown name is called out here where it
 * can still be fixed. The `<datalist>` makes the valid set discoverable without
 * a 1,000-entry dropdown.
 */
export function IconField({ label, value, onChange, hint, className }: IconFieldProps) {
  const id = useFieldId();
  const listId = `${id}-icons`;
  const known = isKnownIcon(value);

  return (
    <FieldShell
      label={label}
      htmlFor={id}
      hint={hint ?? "lucide name"}
      error={value && !known ? `"${value}" isn't a bundled icon  -  it will render as a dot.` : undefined}
      className={className}
    >
      <div className="flex gap-2">
        <span
          className={cn(
            "flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl border",
            known ? "border-border bg-accent-soft text-accent" : "border-border bg-surface-2 text-text-faint",
          )}
        >
          <Icon name={value} size={18} />
        </span>
        <input
          id={id}
          type="text"
          list={listId}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Rocket"
          className={cn(inputClass(!!value && !known), "min-w-0 flex-1")}
        />
        <datalist id={listId}>
          {ICON_NAMES.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
      </div>
    </FieldShell>
  );
}
