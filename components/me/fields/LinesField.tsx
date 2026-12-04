"use client";

import { useState } from "react";

import { cn } from "@/lib/cn";

import { FieldShell, inputClass, useFieldId } from "./FieldShell";

export interface LinesFieldProps {
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  hint?: string;
  placeholder?: string;
  rows?: number;
  className?: string;
}

/**
 * A `string[]` of full sentences  -  bullet lists like challenges, results,
 * lessons and role achievements  -  edited as one line per item.
 *
 * A chip editor is wrong for these: they are prose, not labels. While the
 * textarea is focused the raw text is kept locally, so pressing Enter for a new
 * bullet isn't immediately swallowed by the empty-line filter; on blur the local
 * copy is dropped and the array becomes the single source again.
 */
export function LinesField({
  label,
  value,
  onChange,
  hint,
  placeholder,
  rows = 4,
  className,
}: LinesFieldProps) {
  const id = useFieldId();
  const [draft, setDraft] = useState<string | null>(null);
  const text = draft ?? value.join("\n");

  return (
    <FieldShell label={label} htmlFor={id} hint={hint ?? "one per line"} className={className}>
      <textarea
        id={id}
        value={text}
        rows={rows}
        placeholder={placeholder}
        onChange={(event) => {
          const next = event.target.value;
          setDraft(next);
          onChange(
            next
              .split("\n")
              .map((line) => line.trim())
              .filter(Boolean),
          );
        }}
        onBlur={() => setDraft(null)}
        className={cn(inputClass(), "resize-y leading-relaxed")}
      />
      <p className="mt-1 text-xs text-text-faint">
        {value.length} {value.length === 1 ? "item" : "items"}
      </p>
    </FieldShell>
  );
}
