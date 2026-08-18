"use client";

import { cn } from "@/lib/cn";

import { FieldShell, inputClass, useFieldId } from "./FieldShell";

export interface TextAreaProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  placeholder?: string;
  rows?: number;
  className?: string;
}

export function TextArea({
  label,
  value,
  onChange,
  hint,
  placeholder,
  rows = 4,
  className,
}: TextAreaProps) {
  const id = useFieldId();
  return (
    <FieldShell label={label} htmlFor={id} hint={hint} className={className}>
      <textarea
        id={id}
        value={value}
        rows={rows}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={cn(inputClass(), "resize-y leading-relaxed")}
      />
    </FieldShell>
  );
}
