"use client";

import { FieldShell, inputClass, useFieldId } from "./FieldShell";

export interface TextFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  placeholder?: string;
  error?: string;
  /** `url` and `email` get the right mobile keyboard; everything else is text. */
  type?: "text" | "url" | "email" | "date";
  className?: string;
}

export function TextField({
  label,
  value,
  onChange,
  hint,
  placeholder,
  error,
  type = "text",
  className,
}: TextFieldProps) {
  const id = useFieldId();
  return (
    <FieldShell label={label} htmlFor={id} hint={hint} error={error} className={className}>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-invalid={error ? true : undefined}
        className={inputClass(!!error)}
      />
    </FieldShell>
  );
}
