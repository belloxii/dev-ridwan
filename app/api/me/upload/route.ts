/**
 * Uploads for pictures and the résumé.
 *
 * Two destinations, picked by environment:
 *
 *   Vercel Blob — when `BLOB_READ_WRITE_TOKEN` is set. Uses Blob's HTTP API
 *     directly via `fetch` rather than adding the SDK as a dependency.
 *   `public/uploads/` — when the filesystem is writable (local development).
 *     Files land in the repo and must be committed to appear on a deployment.
 *
 * If neither applies, the response says so and points at pasting a URL instead
 * of failing silently or pretending the file was stored.
 */
import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { NextResponse } from "next/server";

import { hasSession } from "@/lib/me/auth";

export const runtime = "nodejs";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024;

/**
 * SVG is deliberately absent. `dangerouslyAllowSVG` is on for the bundled
 * placeholder art, and an uploaded SVG served straight from `/uploads` would
 * bypass the optimizer's CSP. Paste a URL if you genuinely need vector art.
 */
const IMAGE_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};

const DOCUMENT_TYPES: Record<string, string> = {
  "application/pdf": "pdf",
};

/** Strips everything that could escape the uploads directory or confuse a URL. */
function safeStem(name: string): string {
  const withoutExtension = name.replace(/\.[^.]*$/, "");
  const cleaned = withoutExtension
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return cleaned || "upload";
}

export async function POST(request: Request) {
  if (!(await hasSession())) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  let file: File | null = null;
  try {
    const form = await request.formData();
    const candidate = form.get("file");
    if (candidate instanceof File) file = candidate;
  } catch {
    return NextResponse.json({ error: "Expected a multipart form upload." }, { status: 400 });
  }

  if (!file) return NextResponse.json({ error: "No file was included." }, { status: 400 });

  const extension = IMAGE_TYPES[file.type] ?? DOCUMENT_TYPES[file.type];
  if (!extension) {
    return NextResponse.json(
      {
        error:
          "Unsupported file type. Images: PNG, JPEG, WebP, GIF, AVIF. Documents: PDF. " +
          "For anything else, paste a URL instead.",
      },
      { status: 415 },
    );
  }

  const limit = IMAGE_TYPES[file.type] ? MAX_IMAGE_BYTES : MAX_DOCUMENT_BYTES;
  if (file.size > limit) {
    return NextResponse.json(
      { error: `That file is ${(file.size / 1024 / 1024).toFixed(1)} MB — the limit is ${limit / 1024 / 1024} MB.` },
      { status: 413 },
    );
  }

  const bytes = Buffer.from(await file.arrayBuffer());

  // Content-addressed name: no collisions, no randomness, and re-uploading the
  // same file is idempotent rather than piling up near-duplicates.
  const digest = createHash("sha256").update(bytes).digest("hex").slice(0, 8);
  const filename = `${safeStem(file.name)}-${digest}.${extension}`;

  const blobToken = process.env.BLOB_READ_WRITE_TOKEN;
  if (blobToken) {
    try {
      return NextResponse.json({ url: await uploadToBlob(filename, bytes, file.type, blobToken) });
    } catch (error) {
      return NextResponse.json(
        { error: `Blob upload failed: ${(error as Error).message}. You can paste an image URL instead.` },
        { status: 502 },
      );
    }
  }

  // No blob token: only a writable disk is left, which rules out serverless.
  if (process.env.VERCEL || process.env.NETLIFY) {
    return NextResponse.json(
      {
        error:
          "This deployment has no writable filesystem and no BLOB_READ_WRITE_TOKEN, so files can't be " +
          "uploaded here. Paste an image or PDF URL instead, or add a blob token. See the README.",
      },
      { status: 501 },
    );
  }

  try {
    const directory = join(process.cwd(), "public", "uploads");
    await mkdir(directory, { recursive: true });
    await writeFile(join(directory, filename), bytes);
  } catch (error) {
    return NextResponse.json(
      { error: `Could not write the file: ${(error as Error).message}` },
      { status: 500 },
    );
  }

  return NextResponse.json({
    url: `/uploads/${filename}`,
    note: "Saved to public/uploads — commit the file for it to appear on your deployed site.",
  });
}

/**
 * Vercel Blob's HTTP API. Equivalent to what `@vercel/blob`'s `put()` does,
 * without taking on the dependency.
 */
async function uploadToBlob(
  filename: string,
  bytes: Buffer,
  contentType: string,
  token: string,
): Promise<string> {
  const response = await fetch(`https://blob.vercel-storage.com/${encodeURIComponent(filename)}`, {
    method: "PUT",
    headers: {
      authorization: `Bearer ${token}`,
      "x-api-version": "7",
      "x-content-type": contentType,
      // The filename already ends in a content hash, so no extra suffix.
      "x-add-random-suffix": "0",
      "content-type": contentType,
    },
    body: new Uint8Array(bytes),
  });

  const body = (await response.json().catch(() => null)) as { url?: string; error?: { message?: string } } | null;

  if (!response.ok || !body?.url) {
    throw new Error(body?.error?.message || `HTTP ${response.status}`);
  }
  return body.url;
}
