"use client";

import { FieldShell, inputClass, useFieldId } from "./FieldShell";

export interface SelectFieldProps<T extends string> {
  label: string;
  value: T;
  options: readonly T[];
  onChange: (value: T) => void;
  hint?: string;
  /** Display text for an option; the stored value is unchanged. */
  format?: (option: T) => string;
  className?: string;
}

/** Single choice from one of the closed sets in `lib/content/enums.ts`. */
export function SelectField<T extends string>({
  label,
  value,
  options,
  onChange,
  hint,
  format,
  className,
}: SelectFieldProps<T>) {
  const id = useFieldId();
  return (
    <FieldShell label={label} htmlFor={id} hint={hint} className={className}>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value as T)}
        className={inputClass()}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {format ? format(option) : option}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}
