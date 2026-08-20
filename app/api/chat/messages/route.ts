import { NextResponse } from "next/server";

import { notifyOwner } from "@/lib/chat/notify";
import {
  MESSAGE_COLUMNS,
  THREAD_COLUMNS,
  guestTokenFrom,
  serviceClient,
  verifyVisitor,
} from "@/lib/chat/server";
import { MAX_BODY } from "@/lib/chat/types";
import { incrCounter } from "@/lib/content/store";
import { clientIp } from "@/lib/me/auth";

/**
 * Messages per IP per hour through this route.
 *
 * Higher than the 10 the plan sketched: a real back-and-forth runs to a dozen or
 * more messages in a sitting, and cutting someone off mid-conversation is a bug,
 * not a defence. 30/hour still leaves spam nowhere to go, and the per-thread cap
 * in `supabase/schema.sql` (20/minute) is what stops a flood.
 */
const SEND_LIMIT = 30;
const WINDOW_SECONDS = 60 * 60;

const PAGE_LIMIT = 200;

type Supabase = NonNullable<ReturnType<typeof serviceClient>>;

/**
 * Confirms the caller owns the thread they're asking about.
 *
 * The check is the query, not a comparison afterwards: a signed-in visitor's row
 * must match on both `id` and `user_id`, a guest's on both `id` and
 * `guest_token`. A caller with neither credential matches nothing.
 *
 * This route is doing the work RLS would do, because it runs under the service
 * role — the only key that can see guest threads at all.
 */
async function authorize(
  supabase: Supabase,
  request: Request,
  threadId: string,
): Promise<Record<string, unknown> | null> {
  const visitor = await verifyVisitor(request);
  if (visitor) {
    const { data } = await supabase
      .from("threads")
      .select(THREAD_COLUMNS)
      .eq("id", threadId)
      .eq("user_id", visitor.id)
      .maybeSingle();
    return data ?? null;
  }

  const token = guestTokenFrom(request);
  if (token) {
    const { data } = await supabase
      .from("threads")
      .select(THREAD_COLUMNS)
      .eq("id", threadId)
      .eq("guest_token", token)
      .maybeSingle();
    return data ?? null;
  }

  return null;
}

/**
 * Poll for new messages.
 *
 * This is how a *guest* keeps up: they have no `auth.uid()`, so they can't hold
 * a Supabase realtime subscription. Signed-in visitors don't normally call this
 * — they're subscribed straight to Postgres changes — but it works for them too
 * and is the fallback if that socket drops.
 *
 * `?after=<id>` returns only what's newer, so a poll is cheap.
 */
export async function GET(request: Request) {
  const supabase = serviceClient();
  if (!supabase) {
    return NextResponse.json({ error: "Chat isn't set up on this site yet." }, { status: 503 });
  }

  const url = new URL(request.url);
  const threadId = url.searchParams.get("threadId")?.trim();
  if (!threadId) {
    return NextResponse.json({ error: "Which conversation?" }, { status: 400 });
  }

  const thread = await authorize(supabase, request, threadId);
  if (!thread) {
    return NextResponse.json({ error: "That conversation isn't yours to read." }, { status: 403 });
  }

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
    return NextResponse.json({ error: "Could not load messages." }, { status: 503 });
  }

  return NextResponse.json({ messages: data ?? [] });
}

/**
 * Send a message as the visitor.
 *
 * `sender` is set here and is never read from the request, so nothing a visitor
 * sends can arrive looking like a reply from the owner.
 */
export async function POST(request: Request) {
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
  if (!text) return NextResponse.json({ error: "The message is empty." }, { status: 400 });
  if (text.length > MAX_BODY) {
    return NextResponse.json(
      { error: `That message is too long — ${MAX_BODY} characters maximum.` },
      { status: 400 },
    );
  }

  const thread = await authorize(supabase, request, threadId);
  if (!thread) {
    return NextResponse.json({ error: "That conversation isn't yours to write to." }, { status: 403 });
  }

  const ip = clientIp(request);
  try {
    if ((await incrCounter(`chat:send:${ip}`, WINDOW_SECONDS)) > SEND_LIMIT) {
      return NextResponse.json(
        { error: "You've sent a lot of messages — please try again a bit later." },
        { status: 429 },
      );
    }
  } catch {
    // Counter outage: fall through to the database's own per-thread limit.
  }

  const { data, error } = await supabase
    .from("messages")
    .insert({ thread_id: threadId, sender: "visitor", body: text })
    .select(MESSAGE_COLUMNS)
    .single();

  if (error) {
    // The 20-a-minute trigger raises here, and its message is written to be read.
    return NextResponse.json(
      { error: error.message.includes("Too many") ? error.message : "Could not send that message." },
      { status: error.message.includes("Too many") ? 429 : 503 },
    );
  }

  // The message is already committed. `notifyOwner` swallows its own failures, so
  // awaiting it can only delay the response, never fail it — and awaiting is what
  // keeps the work from being cut off when the serverless invocation ends.
  await notifyOwner({
    threadId,
    visitorName: String(thread.visitor_name ?? "Someone"),
    verified: thread.verified === true,
  });

  return NextResponse.json({ message: data });
}
