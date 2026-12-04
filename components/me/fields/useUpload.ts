"use client";

import { useState } from "react";

/**
 * Posts a file to `/api/me/upload` and returns the URL to store.
 *
 * The route decides where the bytes go (Vercel Blob or `public/uploads`) and can
 * legitimately refuse  -  on a serverless host with no blob token there is nowhere
 * to put them. Its explanation is surfaced verbatim rather than flattened into
 * "upload failed", because the fix (paste a URL, or add a token) depends on it.
 */
export function useUpload() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  async function upload(file: File): Promise<string | null> {
    setBusy(true);
    setError(null);
    setNote(null);

    try {
      const body = new FormData();
      body.append("file", file);

      const response = await fetch("/api/me/upload", { method: "POST", body });
      const payload = (await response.json().catch(() => null)) as
        | { url?: string; note?: string; error?: string }
        | null;

      if (!response.ok || !payload?.url) {
        setError(payload?.error ?? `Upload failed (HTTP ${response.status}).`);
        return null;
      }

      setNote(payload.note ?? null);
      return payload.url;
    } catch (cause) {
      setError(`Upload failed: ${(cause as Error).message}`);
      return null;
    } finally {
      setBusy(false);
    }
  }

  return { upload, busy, error, note, clearError: () => setError(null) };
}
