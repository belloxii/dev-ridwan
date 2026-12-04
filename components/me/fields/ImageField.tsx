"use client";

import { useRef } from "react";

import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

import { FieldShell, inputClass, useFieldId } from "./FieldShell";
import { useUpload } from "./useUpload";

export interface ImageFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  /** Tailwind aspect class for the preview, e.g. "aspect-[16/9]". */
  aspect?: string;
  className?: string;
}

/**
 * A picture: paste a URL or path, or upload a file.
 *
 * The preview is a plain `<img>` on purpose. `next/image` only accepts hosts
 * listed in `next.config.ts`, and this field has to be able to preview any URL
 * the owner pastes  -  including one that the public site will then fail to
 * optimize, which is exactly when seeing it here is useful.
 */
export function ImageField({
  label,
  value,
  onChange,
  hint,
  aspect = "aspect-[16/9]",
  className,
}: ImageFieldProps) {
  const id = useFieldId();
  const fileInput = useRef<HTMLInputElement>(null);
  const { upload, busy, error, note } = useUpload();

  return (
    <FieldShell
      label={label}
      htmlFor={id}
      hint={hint ?? "URL or /path"}
      error={error ?? undefined}
      className={className}
    >
      <div className="flex gap-2">
        <input
          id={id}
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="/assets/… or https://…"
          className={cn(inputClass(), "min-w-0 flex-1")}
        />
        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          disabled={busy}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-2.5 text-sm font-medium text-text transition-colors hover:bg-surface-2 disabled:opacity-60"
        >
          <Icon name={busy ? "Clock" : "Camera"} size={15} />
          {busy ? "Uploading…" : "Upload"}
        </button>
        <input
          ref={fileInput}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
          className="hidden"
          onChange={async (event) => {
            const file = event.target.files?.[0];
            // Reset first: picking the same file twice must still fire onChange.
            event.target.value = "";
            if (!file) return;
            const url = await upload(file);
            if (url) onChange(url);
          }}
        />
      </div>

      {note && <p className="mt-1.5 text-xs text-amber">{note}</p>}

      {value && (
        <div
          className={cn(
            "relative mt-2 overflow-hidden rounded-xl border border-border bg-surface-2",
            aspect,
          )}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- see component doc: previews any host */}
          <img src={value} alt="" className="h-full w-full object-cover" />
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label={`Clear ${label}`}
            className="absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-surface/90 text-text-muted transition-colors hover:text-text"
          >
            <Icon name="X" size={14} />
          </button>
        </div>
      )}
    </FieldShell>
  );
}
