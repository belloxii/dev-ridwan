import { NextResponse } from "next/server";

import { notifyStatus } from "@/lib/chat/notify";
import {
  MESSAGE_COLUMNS,
  THREAD_COLUMNS,
  chatServerStatus,
  serviceClient,
} from "@/lib/chat/server";
import { MAX_BODY } from "@/lib/chat/types";
import { hasSession } from "@/lib/me/auth";

const THREAD_LIMIT = 100;
const PAGE_LIMIT = 300;

/**
 * The owner's side of the chat: list conversations, read one, reply, mark read,
 * delete.
 *
 * Everything here runs under the service role, which bypasses RLS — so
 * `hasSession()` is the only thing standing between a stranger and the whole
 * inbox. This project has no `middleware.ts`; the guard is the first statement of
 * every handler, deliberately identical each time so a missing one is obvious.
 *
 * The owner polls rather than subscribing. The PIN session has no subject, so
 * there is no Supabase JWT to hold a socket with, and minting one would mean a
 * `SUPABASE_JWT_SECRET` and token-refresh code for a single user who gets a
 * WhatsApp ping anyway. The trade is stated in the README.
 */
export async function GET(request: Request) {
  if (!(await hasSession())) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const status = chatServerStatus();
  const notify = notifyStatus();

  const supabase = serviceClient();
  if (!supabase) {
    // Not an error — an unconfigured inbox is a legitimate state, and the editor
    // shows `detail` so it's clear which variable is missing.
    return NextResponse.json({ status, notify, threads: [], messages: [] });
  }

  const url = new URL(request.url);
  const threadId = url.searchParams.get("threadId")?.trim();

  if (threadId) {
    const afterRaw = url.searchParams.get("after");
    const after = afterRaw === null ? null : Number(afterRaw);
    if (after !== null && !Number.isSafeInteger(after)) {
      return NextResponse.json({ error: "`after` must be a message id." }, { status: 400 });
    }

    let query = supabase
      .from("messages")
      .select(MESSAGE_COLUMNS)
      .eq("thread_id", threadId)
      .order("id", { ascending: true })
      .limit(PAGE_LIMIT);
    if (after !== null) query = query.gt("id", after);

    const { data, error } = await query;
    if (error) {
      return NextResponse.json({ error: "Could not load that conversation." }, { status: 503 });
    }
    return NextResponse.json({ status, notify, messages: data ?? [] });
  }

  const { data, error } = await supabase
    .from("threads")
    .select(THREAD_COLUMNS)
    .order("last_message_at", { ascending: false })
    .limit(THREAD_LIMIT);

  if (error) {
    return NextResponse.json({ error: `Could not read the inbox: ${error.message}` }, { status: 503 });
  }

  return NextResponse.json({ status, notify, threads: data ?? [] });
}

/** Reply. `sender` is hardcoded, so a reply can only ever come from this handler. */
export async function POST(request: Request) {
  if (!(await hasSession())) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const supabase = serviceClient();
  if (!supabase) {
    return NextResponse.json({ error: "Chat isn't set up on this site yet." }, { status: 503 });
  }

  const payload = (await request.json().catch(() => null)) as
    | { threadId?: unknown; body?: unknown }
    | null;
  if (!payload || typeof payload !== "object") {
    return NextResponse.json({ error: "Expected a conversation id and a message." }, { status: 400 });
  }

  const threadId = typeof payload.threadId === "string" ? payload.threadId.trim() : "";
  const text = typeof payload.body === "string" ? payload.body.trim() : "";

  if (!threadId) return NextResponse.json({ error: "Which conversation?" }, { status: 400 });
  if (!text) return NextResponse.json({ error: "The reply is empty." }, { status: 400 });
  if (text.length > MAX_BODY) {
    return NextResponse.json(
      { error: `That reply is too long — ${MAX_BODY} characters maximum.` },
      { status: 400 },
    );
  }

  const { data, error } = await supabase
    .from("messages")
    .insert({ thread_id: threadId, sender: "owner", body: text })
    .select(MESSAGE_COLUMNS)
    .single();

  if (error) {
    return NextResponse.json({ error: `Could not send that reply: ${error.message}` }, { status: 503 });
  }

  // Replying means it's been read.
  await supabase.from("threads").update({ owner_unread: 0 }).eq("id", threadId);

  return NextResponse.json({ message: data });
}

/** Mark a conversation read. */
export async function PATCH(request: Request) {
  if (!(await hasSession())) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const supabase = serviceClient();
  if (!supabase) {
    return NextResponse.json({ error: "Chat isn't set up on this site yet." }, { status: 503 });
  }

  const payload = (await request.json().catch(() => null)) as { threadId?: unknown } | null;
  const threadId = typeof payload?.threadId === "string" ? payload.threadId.trim() : "";
  if (!threadId) return NextResponse.json({ error: "Which conversation?" }, { status: 400 });

  const { error } = await supabase.from("threads").update({ owner_unread: 0 }).eq("id", threadId);
  if (error) {
    return NextResponse.json({ error: "Could not mark that as read." }, { status: 503 });
  }
  return NextResponse.json({ ok: true });
}

/**
 * Delete a conversation and its messages — for spam, and for honouring a
 * visitor's request to be forgotten.
 *
 * The id is a query parameter rather than a body: request bodies on DELETE are
 * legal but not universally forwarded by proxies, and this one has to work.
 */
export async function DELETE(request: Request) {
  if (!(await hasSession())) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const supabase = serviceClient();
  if (!supabase) {
    return NextResponse.json({ error: "Chat isn't set up on this site yet." }, { status: 503 });
  }

  const threadId = new URL(request.url).searchParams.get("threadId")?.trim();
  if (!threadId) return NextResponse.json({ error: "Which conversation?" }, { status: 400 });

  // Messages go with it — `messages.thread_id` is `on delete cascade`.
  const { error } = await supabase.from("threads").delete().eq("id", threadId);
  if (error) {
    return NextResponse.json({ error: "Could not delete that conversation." }, { status: 503 });
  }
  return NextResponse.json({ ok: true });
}
