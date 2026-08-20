/**
 * The server's Supabase client — service role.
 *
 * Server-only: imports `node:crypto`, so pulling this into a client component
 * fails at build time rather than leaking the key. Same guard `lib/content/store.ts`
 * relies on.
 *
 * This client bypasses RLS entirely, which is exactly why it exists and exactly
 * why every handler that uses it has to do its own authorisation. Two callers
 * genuinely need it:
 *
 *   Guests  — they have no `auth.uid()`, so no RLS policy can ever match them.
 *             Their rows are unreachable with the anon key by construction and
 *             are served only through our routes, authorised by `guest_token`.
 *   Owner   — authenticated by this app's PIN gate, which Supabase knows nothing
 *             about. Rather than mint a Supabase JWT for a session that has no
 *             subject, `/me` reads and writes through here.
 */
import { randomBytes } from "node:crypto";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { GUEST_TOKEN_HEADER, identityFromUser, type VisitorIdentity } from "@/lib/chat/types";

/**
 * The project URL is deliberately the same `NEXT_PUBLIC_` variable the browser
 * uses — it's the same project, and it isn't a secret. Only the key differs.
 */
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

export interface ChatServerStatus {
  ready: boolean;
  /** Shown in `/me` so it's never ambiguous why the inbox is empty. */
  detail: string;
}

export function chatServerStatus(): ChatServerStatus {
  if (!SUPABASE_URL) {
    return { ready: false, detail: "NEXT_PUBLIC_SUPABASE_URL is not set." };
  }
  if (!SERVICE_KEY) {
    return { ready: false, detail: "SUPABASE_SERVICE_ROLE_KEY is not set." };
  }
  return { ready: true, detail: "Connected to Supabase." };
}

let client: SupabaseClient | null = null;

/** The shared service-role client, or null when chat isn't configured. */
export function serviceClient(): SupabaseClient | null {
  if (!SUPABASE_URL || !SERVICE_KEY) return null;
  client ??= createClient(SUPABASE_URL, SERVICE_KEY, {
    // No session to persist or refresh: this key *is* the credential, and every
    // request is a fresh serverless invocation.
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  return client;
}

/** A guest's bearer-equivalent. 32 hex chars of entropy, stored in localStorage. */
export function newGuestToken(): string {
  return randomBytes(24).toString("hex");
}

/**
 * The guest token from the request, if there is one.
 *
 * It rides in a header rather than the query string so it never lands in an
 * access log or a `Referer`. Length-checked here so an obviously bogus value is
 * rejected before it reaches a query.
 */
export function guestTokenFrom(request: Request): string | null {
  const token = request.headers.get(GUEST_TOKEN_HEADER)?.trim();
  if (!token || token.length < 16 || token.length > 128) return null;
  return token;
}

export interface VerifiedVisitor extends VisitorIdentity {
  /** The Supabase `auth.users` id. */
  id: string;
}

/**
 * Verifies a signed-in visitor from the `Authorization: Bearer <token>` header.
 *
 * This is a round trip to Supabase's `/auth/v1/user`, not a local signature
 * check — which is the point. It means the app needs no `SUPABASE_JWT_SECRET`,
 * and a revoked session stops working immediately instead of at expiry.
 *
 * Returns null for a missing, malformed, expired or revoked token. Callers must
 * treat null as "not signed in", never as "signed in as somebody".
 */
export async function verifyVisitor(request: Request): Promise<VerifiedVisitor | null> {
  const header = request.headers.get("authorization");
  if (!header?.toLowerCase().startsWith("bearer ")) return null;

  const token = header.slice(7).trim();
  if (!token) return null;

  const supabase = serviceClient();
  if (!supabase) return null;

  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) return null;

  return { id: data.user.id, ...identityFromUser(data.user) };
}

/** Columns the visitor-facing routes return. Never `guest_token`, never internals. */
export const THREAD_COLUMNS =
  "id, visitor_name, visitor_email, verified, avatar_url, created_at, last_message_at, owner_unread";

export const MESSAGE_COLUMNS = "id, thread_id, sender, body, created_at";
