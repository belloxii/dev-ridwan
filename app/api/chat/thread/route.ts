import { NextResponse } from "next/server";

import {
  MESSAGE_COLUMNS,
  THREAD_COLUMNS,
  guestTokenFrom,
  newGuestToken,
  serviceClient,
  verifyVisitor,
} from "@/lib/chat/server";
import { EMAIL_RE } from "@/lib/chat/types";
import { incrCounter } from "@/lib/content/store";
import { clientIp } from "@/lib/me/auth";

/** New conversations per IP per hour. A visitor only ever needs one. */
const THREAD_LIMIT = 3;
const WINDOW_SECONDS = 60 * 60;

/** How much history a returning visitor gets back. */
const HISTORY_LIMIT = 200;

/** Postgres unique-violation. Two tabs opening at once both try to create a thread. */
const UNIQUE_VIOLATION = "23505";

/**
 * Resolves the caller's conversation, creating it if this is their first message.
 *
 * Three ways in, tried in that order:
 *
 *   `Authorization: Bearer <supabase jwt>`  a Google-signed-in visitor
 *   `x-guest-token: <token>`                a returning guest
 *   `{ name, email }` in the body           a new guest
 *
 * Signed-in visitors could create their own thread directly under RLS, but they
 * come through here too: it keeps thread creation rate-limited in one place, and
 * it means both kinds of visitor get an identically-shaped response.
 */
export async function POST(request: Request) {
  const supabase = serviceClient();
  if (!supabase) {
    return NextResponse.json({ error: "Chat isn't set up on this site yet." }, { status: 503 });
  }

  /* --------------------------- signed-in visitor --------------------------- */
  const visitor = await verifyVisitor(request);
  if (visitor) {
    const { data: existing, error: readError } = await supabase
      .from("threads")
      .select(THREAD_COLUMNS)
      .eq("user_id", visitor.id)
      .maybeSingle();

    if (readError) {
      return NextResponse.json({ error: "Could not open your conversation." }, { status: 503 });
    }

    if (existing) {
      // Google avatar URLs expire and display names change, so refresh both
      // rather than showing the owner a stale card forever.
      await supabase
        .from("threads")
        .update({
          visitor_name: visitor.name,
          visitor_email: visitor.email,
          avatar_url: visitor.avatar,
        })
        .eq("id", existing.id);

      return withHistory(supabase, {
        ...existing,
        visitor_name: visitor.name,
        visitor_email: visitor.email,
        avatar_url: visitor.avatar,
      });
    }

    const created = await createThread(supabase, {
      user_id: visitor.id,
      visitor_name: visitor.name,
      visitor_email: visitor.email,
      verified: true,
      avatar_url: visitor.avatar,
    });

    // Lost the race with another tab: their row is the real one.
    if (created.conflict) {
      const { data: raced } = await supabase
        .from("threads")
        .select(THREAD_COLUMNS)
        .eq("user_id", visitor.id)
        .maybeSingle();
      if (raced) return withHistory(supabase, raced);
    }
    if (!created.thread) {
      return NextResponse.json({ error: "Could not start a conversation." }, { status: 503 });
    }
    return NextResponse.json({ thread: created.thread, messages: [] });
  }

  /* ---------------------------- returning guest --------------------------- */
  const token = guestTokenFrom(request);
  if (token) {
    const { data: existing } = await supabase
      .from("threads")
      .select(THREAD_COLUMNS)
      .eq("guest_token", token)
      .maybeSingle();

    if (existing) return withHistory(supabase, existing);

    // A token that matches nothing is stale, not an attack — the client clears
    // it and offers to start again.
    return NextResponse.json(
      { error: "That conversation is no longer available. Start a new one." },
      { status: 404 },
    );
  }

  /* ------------------------------- new guest ------------------------------ */
  const body = (await request.json().catch(() => null)) as
    | { name?: unknown; email?: unknown }
    | null;
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Expected a name and an email." }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";

  if (!name) return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
  if (name.length > 120) {
    return NextResponse.json({ error: "That name is too long." }, { status: 400 });
  }
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }
  if (email.length > 200) {
    return NextResponse.json({ error: "That email address is too long." }, { status: 400 });
  }

  const ip = clientIp(request);
  try {
    if ((await incrCounter(`chat:thread:${ip}`, WINDOW_SECONDS)) > THREAD_LIMIT) {
      return NextResponse.json(
        { error: "Too many new conversations from this connection. Try again later." },
        { status: 429 },
      );
    }
  } catch {
    // A counter outage must not close the front door; the DB-side per-thread
    // limit in supabase/schema.sql still applies to whatever gets through.
  }

  const guestToken = newGuestToken();
  const created = await createThread(supabase, {
    guest_token: guestToken,
    visitor_name: name,
    visitor_email: email,
    verified: false,
  });

  if (!created.thread) {
    return NextResponse.json({ error: "Could not start a conversation." }, { status: 503 });
  }

  // The only time this token is ever sent to the client. It goes into their
  // localStorage and comes back in the `x-guest-token` header from then on.
  return NextResponse.json({ thread: created.thread, guestToken, messages: [] });
}

/* -------------------------------- helpers -------------------------------- */

type Supabase = NonNullable<ReturnType<typeof serviceClient>>;

async function createThread(supabase: Supabase, row: Record<string, unknown>) {
  const { data, error } = await supabase.from("threads").insert(row).select(THREAD_COLUMNS).single();
  if (error) {
    if (error.code === UNIQUE_VIOLATION) return { thread: null, conflict: true };
    console.warn(`[chat] could not create thread: ${error.message}`);
    return { thread: null, conflict: false };
  }
  return { thread: data, conflict: false };
}

/** A thread plus its recent history, in the shape the client expects. */
async function withHistory(supabase: Supabase, thread: Record<string, unknown>) {
  const { data, error } = await supabase
    .from("messages")
    .select(MESSAGE_COLUMNS)
    .eq("thread_id", thread.id as string)
    .order("id", { ascending: true })
    .limit(HISTORY_LIMIT);

  if (error) {
    return NextResponse.json({ error: "Could not load your messages." }, { status: 503 });
  }
  return NextResponse.json({ thread, messages: data ?? [] });
}
