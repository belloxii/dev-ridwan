"use client";

import { useState } from "react";

import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

import { FieldShell, inputClass, useFieldId } from "./FieldShell";

export interface TagsFieldProps {
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  hint?: string;
  placeholder?: string;
  className?: string;
}

/**
 * Chip editor for `string[]`  -  tags, tech lists, skills, achievements bullets.
 *
 * Enter or comma commits the draft; Backspace in an empty box removes the last
 * chip. The draft is also committed on blur, so a value typed and left behind
 * isn't silently lost when the field loses focus.
 */
export function TagsField({ label, value, onChange, hint, placeholder, className }: TagsFieldProps) {
  const id = useFieldId();
  const [draft, setDraft] = useState("");

  const commit = (raw: string) => {
    const additions = raw
      .split(",")
      .map((part) => part.trim())
      .filter((part) => part && !value.includes(part));
    if (additions.length) onChange([...value, ...additions]);
    setDraft("");
  };

  const remove = (index: number) => onChange(value.filter((_, i) => i !== index));

  return (
    <FieldShell
      label={label}
      htmlFor={id}
      hint={hint ?? "Enter or comma to add"}
      className={className}
    >
      {value.length > 0 && (
        <ul className="mb-2 flex flex-wrap gap-1.5">
          {value.map((tag, index) => (
            <li key={`${tag}-${index}`}>
              <span className="inline-flex items-center gap-1 rounded-lg bg-accent-soft py-1 pl-2.5 pr-1 text-xs font-medium text-accent">
                {tag}
                <button
                  type="button"
                  onClick={() => remove(index)}
                  aria-label={`Remove ${tag}`}
                  className="rounded p-0.5 text-accent/70 transition-colors hover:text-accent"
                >
                  <Icon name="X" size={12} />
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
      <input
        id={id}
        type="text"
        value={draft}
        placeholder={placeholder ?? "Add and press Enter"}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={() => draft.trim() && commit(draft)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === ",") {
            event.preventDefault();
            commit(draft);
          } else if (event.key === "Backspace" && !draft && value.length) {
            remove(value.length - 1);
          }
        }}
        className={cn(inputClass(), "text-sm")}
      />
    </FieldShell>
  );
}
