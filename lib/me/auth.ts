/**
 * The PIN gate for `/me`.
 *
 * Server-only: imports `node:crypto`, so it cannot be pulled into a client
 * bundle, and neither `ME_PIN` nor `ME_SESSION_SECRET` is `NEXT_PUBLIC_` — the
 * PIN is never sent to the browser in any form.
 *
 * How it works: `POST /api/me/auth` compares the submitted PIN against `ME_PIN`
 * in constant time, and on success issues a signed cookie `<expiry>.<HMAC>`.
 * Every mutating request re-verifies that signature server-side; the cookie
 * carries no privileges of its own and cannot be forged without the secret.
 *
 * This is honest about what it is: single-factor, no recovery, appropriate for
 * site copy and nothing more sensitive.
 */
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

import { incrCounter } from "@/lib/content/store";

export const SESSION_COOKIE = "me_session";

const SESSION_HOURS = 12;
const MIN_PIN_LENGTH = 6;

/** Login attempts allowed per IP per window. */
const RATE_LIMIT = 5;
const RATE_WINDOW_SECONDS = 15 * 60;

/* ------------------------------ configuration ----------------------------- */

export type GateStatus =
  | { armed: true }
  | { armed: false; reason: string };

/**
 * Whether the gate is usable at all. A missing or too-short PIN is a
 * configuration error, and it fails closed: `/me` explains what to set rather
 * than letting anyone in.
 */
export function gateStatus(): GateStatus {
  const pin = process.env.ME_PIN;

  if (!pin) {
    return {
      armed: false,
      reason:
        "ME_PIN is not set, so the editor is locked. Add ME_PIN (at least " +
        `${MIN_PIN_LENGTH} characters) to your environment and restart. See the /me section of the README.`,
    };
  }
  if (pin.length < MIN_PIN_LENGTH) {
    return {
      armed: false,
      reason:
        `ME_PIN is shorter than ${MIN_PIN_LENGTH} characters, which is too short to be worth rate ` +
        "limiting. Choose a longer PIN and restart.",
    };
  }
  if (!sessionSecret()) {
    return {
      armed: false,
      reason:
        "ME_SESSION_SECRET is not set, so sessions cannot be signed. Add a long random value to your " +
        "environment and restart.",
    };
  }
  return { armed: true };
}

/**
 * The HMAC key. In development a missing secret falls back to a per-process
 * random value: sessions then survive until the server restarts, which is
 * convenient locally and impossible to rely on accidentally in production,
 * where `gateStatus()` refuses to arm without a real secret.
 */
const devSecret = process.env.NODE_ENV === "production" ? "" : randomBytes(32).toString("hex");

function sessionSecret(): string {
  return process.env.ME_SESSION_SECRET || devSecret;
}

/* --------------------------------- helpers -------------------------------- */

/** Constant-time comparison over fixed-length digests of the two inputs. */
function sameSecret(a: string, b: string): boolean {
  const secret = sessionSecret();
  const digest = (value: string) => createHmac("sha256", secret).update(value).digest();
  return timingSafeEqual(digest(a), digest(b));
}

function sign(payload: string): string {
  return createHmac("sha256", sessionSecret()).update(payload).digest("hex");
}

/* ---------------------------------- login --------------------------------- */

export type LoginResult =
  | { ok: true }
  | { ok: false; status: number; message: string };

/**
 * Checks a submitted PIN, rate limited per IP.
 *
 * The limit is counted *before* the comparison, so a burst of guesses is capped
 * whether or not any of them is correct.
 */
export async function attemptLogin(pin: unknown, ip: string): Promise<LoginResult> {
  const gate = gateStatus();
  if (!gate.armed) return { ok: false, status: 503, message: gate.reason };

  const attempts = await incrCounter(`me:login:${ip}`, RATE_WINDOW_SECONDS);
  if (attempts > RATE_LIMIT) {
    return {
      ok: false,
      status: 429,
      message: `Too many attempts. Try again in ${Math.round(RATE_WINDOW_SECONDS / 60)} minutes.`,
    };
  }

  if (typeof pin !== "string" || !pin) {
    return { ok: false, status: 400, message: "Enter your PIN." };
  }
  if (!sameSecret(pin, process.env.ME_PIN as string)) {
    const left = Math.max(0, RATE_LIMIT - attempts);
    return {
      ok: false,
      status: 401,
      message: left > 0 ? `Incorrect PIN. ${left} attempt${left === 1 ? "" : "s"} left.` : "Incorrect PIN.",
    };
  }

  return { ok: true };
}

/* -------------------------------- sessions -------------------------------- */

/** Issues the signed session cookie. Call only after `attemptLogin` succeeds. */
export async function createSession(): Promise<void> {
  const expires = Date.now() + SESSION_HOURS * 60 * 60 * 1000;
  const payload = String(expires);
  const store = await cookies();

  store.set(SESSION_COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(expires),
  });
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
}

/**
 * Verifies the session cookie: correct signature, and not expired.
 *
 * Everything here is derived from the cookie plus the server-side secret — the
 * expiry is inside the signed payload, so extending it requires the secret.
 */
export async function hasSession(): Promise<boolean> {
  if (!gateStatus().armed) return false;

  const raw = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!raw) return false;

  const separator = raw.lastIndexOf(".");
  if (separator <= 0) return false;

  const payload = raw.slice(0, separator);
  const signature = raw.slice(separator + 1);

  const expected = sign(payload);
  if (signature.length !== expected.length) return false;
  if (!timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return false;

  const expires = Number(payload);
  return Number.isFinite(expires) && expires > Date.now();
}

/** Best-effort client IP for rate limiting, behind a proxy or not. */
export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}
