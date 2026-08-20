/**
 * Shapes returned by the chat API and read straight from Postgres.
 *
 * Field names are snake_case on purpose: these objects come back from Supabase
 * as table rows, and renaming them in transit would mean a mapping layer in
 * three places (the browser's direct-from-Supabase reads, the guest poll route,
 * and the owner's inbox) that earns nothing.
 *
 * Type-only imports of `@supabase/supabase-js` here, so this module is safe to
 * pull into either half of the app.
 */
import type { User } from "@supabase/supabase-js";

export interface ChatThread {
  id: string;
  visitor_name: string;
  visitor_email: string;
  /** True only for Google sign-ins — a guest's email address is never proven. */
  verified: boolean;
  avatar_url: string | null;
  created_at: string;
  last_message_at: string;
  owner_unread: number;
}

export interface ChatMessage {
  id: number;
  thread_id: string;
  sender: "visitor" | "owner";
  body: string;
  created_at: string;
}

/** Matches the `char_length(body) between 1 and 4000` check in supabase/schema.sql. */
export const MAX_BODY = 4000;

/**
 * Folds new rows into a list: ordered by id, no duplicates, later copy wins.
 *
 * Both sides need it. The visitor's realtime subscription and their poll can
 * deliver the same row, and the inbox's poll overlaps the reply it just inserted
 * locally. Sorting by id rather than `created_at` because the id is the sequence
 * Postgres actually assigned; two messages in the same millisecond still order.
 */
export function mergeMessages(prev: ChatMessage[], incoming: ChatMessage[]): ChatMessage[] {
  if (incoming.length === 0) return prev;
  const byId = new Map(prev.map((m) => [m.id, m]));
  for (const m of incoming) byId.set(m.id, m);
  return [...byId.values()].sort((a, b) => a.id - b.id);
}

/**
 * Good enough to catch a typo, not a claim that the address exists — a guest's
 * email is never verified, which is why the inbox labels them as unverified.
 */
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Header the guest's token travels in, so it stays out of URLs and access logs. */
export const GUEST_TOKEN_HEADER = "x-guest-token";

/** Guest identity, held in localStorage. Their only claim on a thread. */
export interface GuestCredentials {
  threadId: string;
  guestToken: string;
}

/** What we need from a signed-in visitor, pulled out of Google's claims. */
export interface VisitorIdentity {
  name: string;
  email: string;
  avatar: string | null;
}

/**
 * Maps a Supabase user onto the fields the chat displays.
 *
 * Google's profile lands under differing metadata keys depending on the shape of
 * the provider response, so try each in turn and fall back to the email's local
 * part rather than rendering a nameless message. Used on both sides: the browser
 * to greet the visitor, the server to stamp their thread.
 */
export function identityFromUser(user: User): VisitorIdentity {
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const str = (key: string) => (typeof meta[key] === "string" ? (meta[key] as string).trim() : "");
  const email = user.email?.trim() || str("email");
  return {
    name: str("full_name") || str("name") || email.split("@")[0] || "Visitor",
    email,
    avatar: str("avatar_url") || str("picture") || null,
  };
}
