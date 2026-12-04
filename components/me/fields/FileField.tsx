"use client";

import { useRef } from "react";

import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

import { FieldShell, inputClass, useFieldId } from "./FieldShell";
import { useUpload } from "./useUpload";

export interface FileFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  /** `accept` for the picker; the API enforces the real limits. */
  accept?: string;
  className?: string;
}

/** A document  -  the résumé. Paste a URL or upload a PDF. */
export function FileField({
  label,
  value,
  onChange,
  hint,
  accept = "application/pdf",
  className,
}: FileFieldProps) {
  const id = useFieldId();
  const fileInput = useRef<HTMLInputElement>(null);
  const { upload, busy, error, note } = useUpload();

  return (
    <FieldShell
      label={label}
      htmlFor={id}
      hint={hint}
      error={error ?? undefined}
      className={className}
    >
      <div className="flex gap-2">
        <input
          id={id}
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="/uploads/resume.pdf or https://…"
          className={cn(inputClass(), "min-w-0 flex-1")}
        />
        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          disabled={busy}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-2.5 text-sm font-medium text-text transition-colors hover:bg-surface-2 disabled:opacity-60"
        >
          <Icon name={busy ? "Clock" : "FileText"} size={15} />
          {busy ? "Uploading…" : "Upload"}
        </button>
        <input
          ref={fileInput}
          type="file"
          accept={accept}
          className="hidden"
          onChange={async (event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (!file) return;
            const url = await upload(file);
            if (url) onChange(url);
          }}
        />
      </div>

      {note && <p className="mt-1.5 text-xs text-amber">{note}</p>}

      {value && (
        <div className="mt-2 flex items-center justify-between gap-3 rounded-xl border border-border bg-surface-2 px-3 py-2">
          <a
            href={value}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-w-0 items-center gap-1.5 text-xs font-medium text-accent hover:underline"
          >
            <Icon name="ExternalLink" size={13} />
            <span className="truncate">Open to check it works</span>
          </a>
          <button
            type="button"
            onClick={() => onChange("")}
            className="shrink-0 text-xs font-medium text-text-faint transition-colors hover:text-rose"
          >
            Remove
          </button>
        </div>
      )}
    </FieldShell>
  );
}
