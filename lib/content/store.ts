/**
 * Where edited content lives.
 *
 * Server-only: imports `node:fs`, so pulling this into a client component fails
 * at build time rather than leaking anything.
 *
 * Content is a single JSON document, so a key-value store is the right shape —
 * no schema, no migrations, no SQL driver. Three adapters:
 *
 *   local  — a JSON file on disk. Default in development.
 *   redis  — Upstash / Vercel KV over their REST API, via plain `fetch`.
 *   none   — no store configured: reads fall back to defaults, writes refused.
 *
 * The `none` adapter exists so an unconfigured production deploy behaves
 * honestly: the site renders the committed defaults and saving returns a clear
 * error instead of silently discarding the edit.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

import type { Overrides } from "@/lib/types";

export type StoreKind = "local" | "redis" | "none";

export interface ContentStore {
  kind: StoreKind;
  /** Shown in the editor so it is never ambiguous whether a save will persist. */
  label: string;
  writable: boolean;
  read(): Promise<Overrides | null>;
  write(overrides: Overrides): Promise<void>;
  /** Increment a counter with a TTL; used for login rate limiting. */
  incr(key: string, ttlSeconds: number): Promise<number>;
}

const CONTENT_KEY = "portfolio:content";
const LOCAL_FILE = join(process.cwd(), "data", "overrides.json");

/** Thrown for expected, explainable failures — surfaced to the editor verbatim. */
export class StoreError extends Error {}

/* ------------------------------ in-memory TTL ----------------------------- */

/**
 * Counter fallback for the local and none adapters. Per-process and lost on
 * restart, which is acceptable for a single-owner dev server; the redis adapter
 * is what makes rate limiting hold across serverless invocations.
 */
const memory = new Map<string, { count: number; expires: number }>();

function memoryIncr(key: string, ttlSeconds: number, now: number): number {
  const existing = memory.get(key);
  if (!existing || existing.expires <= now) {
    memory.set(key, { count: 1, expires: now + ttlSeconds * 1000 });
    return 1;
  }
  existing.count += 1;
  return existing.count;
}

/* -------------------------------- local ---------------------------------- */

function localStore(): ContentStore {
  return {
    kind: "local",
    label: "Local file (data/overrides.json)",
    writable: true,
    async read() {
      try {
        return JSON.parse(await readFile(LOCAL_FILE, "utf8")) as Overrides;
      } catch (error) {
        // A missing file is the normal starting state, not a problem.
        if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
        throw new StoreError(`Could not read ${LOCAL_FILE}: ${(error as Error).message}`);
      }
    },
    async write(overrides) {
      await mkdir(dirname(LOCAL_FILE), { recursive: true });
      await writeFile(LOCAL_FILE, `${JSON.stringify(overrides, null, 2)}\n`, "utf8");
    },
    async incr(key, ttlSeconds) {
      return memoryIncr(key, ttlSeconds, Date.now());
    },
  };
}

/* -------------------------------- redis ---------------------------------- */

function redisConfig(): { url: string; token: string } | null {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return { url: url.replace(/\/$/, ""), token };
}

function redisStore(config: { url: string; token: string }): ContentStore {
  /** Upstash's REST API answers `{ result }` for commands and `{ error }` on failure. */
  async function command<T>(path: string, init?: RequestInit): Promise<T> {
    const response = await fetch(`${config.url}/${path}`, {
      ...init,
      headers: { Authorization: `Bearer ${config.token}`, ...(init?.headers ?? {}) },
      cache: "no-store",
    });
    const body = (await response.json().catch(() => null)) as
      | { result?: unknown; error?: string }
      | Array<{ result?: unknown; error?: string }>
      | null;

    if (!response.ok) {
      const message = Array.isArray(body) ? body[0]?.error : body?.error;
      throw new StoreError(`Store request failed (${response.status})${message ? `: ${message}` : ""}`);
    }
    return body as T;
  }

  return {
    kind: "redis",
    label: "Hosted key-value store (Upstash / Vercel KV)",
    writable: true,
    async read() {
      const { result } = await command<{ result: string | null }>(`get/${encodeURIComponent(CONTENT_KEY)}`);
      if (!result) return null;
      try {
        return JSON.parse(result) as Overrides;
      } catch {
        // Corrupt value: fall back to defaults rather than taking the site down.
        return null;
      }
    },
    async write(overrides) {
      await command(`set/${encodeURIComponent(CONTENT_KEY)}`, {
        method: "POST",
        body: JSON.stringify(overrides),
      });
    },
    async incr(key, ttlSeconds) {
      // One round trip: increment, then (re)set the window's expiry.
      const results = await command<Array<{ result?: number }>>("pipeline", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify([
          ["INCR", key],
          ["EXPIRE", key, String(ttlSeconds)],
        ]),
      });
      return Number(results?.[0]?.result ?? 1);
    },
  };
}

/* --------------------------------- none ---------------------------------- */

function noneStore(): ContentStore {
  return {
    kind: "none",
    label: "No store configured — editing is read-only here",
    writable: false,
    async read() {
      return null;
    },
    async write() {
      throw new StoreError(
        "No content store is configured, so this change cannot be saved. Set KV_REST_API_URL and " +
          "KV_REST_API_TOKEN (Vercel KV or Upstash — the free tier is enough), or set CONTENT_STORE=local " +
          "if this server has a writable disk. See the /me section of the README.",
      );
    },
    async incr(key, ttlSeconds) {
      return memoryIncr(key, ttlSeconds, Date.now());
    },
  };
}

/* ------------------------------- selection ------------------------------- */

let cached: ContentStore | null = null;

/**
 * Picks an adapter from the environment. A hosted store always wins; otherwise
 * the local file is used in development, or in production only when explicitly
 * opted into with `CONTENT_STORE=local` (serverless filesystems are read-only,
 * so defaulting to it there would fail at save time instead of at startup).
 */
export function getStore(): ContentStore {
  if (cached) return cached;

  const preference = process.env.CONTENT_STORE;
  const redis = redisConfig();

  if (preference === "none") cached = noneStore();
  else if (redis && preference !== "local") cached = redisStore(redis);
  else if (preference === "local" || process.env.NODE_ENV !== "production") cached = localStore();
  else cached = noneStore();

  return cached;
}

export async function readOverrides(): Promise<Overrides | null> {
  try {
    return await getStore().read();
  } catch (error) {
    // Never let a store outage break the public site — log and use defaults.
    console.error("[content] read failed, falling back to defaults:", (error as Error).message);
    return null;
  }
}

export async function writeOverrides(overrides: Overrides): Promise<void> {
  // Write errors DO propagate: the editor must be told when a save didn't land.
  await getStore().write(overrides);
}

export async function incrCounter(key: string, ttlSeconds: number): Promise<number> {
  try {
    return await getStore().incr(key, ttlSeconds);
  } catch {
    // Fail closed-ish: a store hiccup shouldn't disable rate limiting entirely.
    return memoryIncr(key, ttlSeconds, Date.now());
  }
}
