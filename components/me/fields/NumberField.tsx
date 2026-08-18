"use client";

import { FieldShell, inputClass, useFieldId } from "./FieldShell";

export interface NumberFieldProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  hint?: string;
  min?: number;
  max?: number;
  step?: number;
  className?: string;
}

export function NumberField({
  label,
  value,
  onChange,
  hint,
  min = 0,
  max,
  step = 1,
  className,
}: NumberFieldProps) {
  const id = useFieldId();
  return (
    <FieldShell label={label} htmlFor={id} hint={hint} className={className}>
      <input
        id={id}
        type="number"
        value={Number.isFinite(value) ? value : 0}
        min={min}
        max={max}
        step={step}
        onChange={(event) => {
          const next = Number(event.target.value);
          // Clearing the box gives NaN; treat that as the minimum rather than
          // writing NaN into content that has to render.
          onChange(Number.isFinite(next) ? next : min);
        }}
        className={inputClass()}
      />
    </FieldShell>
  );
}
