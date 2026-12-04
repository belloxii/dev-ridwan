import { NextResponse } from "next/server";

import { serviceClient } from "@/lib/chat/server";
import { EMAIL_RE } from "@/lib/chat/types";
import { incrCounter } from "@/lib/content/store";
import { clientIp } from "@/lib/me/auth";

const POST_ID_RE = /^[a-z0-9][a-z0-9-]{1,100}$/;
const WINDOW_SECONDS = 60 * 60;
const REQUEST_LIMIT = 60;

export async function GET(request: Request) {
  const postId = new URL(request.url).searchParams.get("postId")?.trim() ?? "";
  if (!POST_ID_RE.test(postId)) {
    return NextResponse.json({ error: "A valid post id is required." }, { status: 400 });
  }

  const supabase = serviceClient();
  if (!supabase) {
    return NextResponse.json({ error: "Post engagement is not configured." }, { status: 503 });
  }

  const { count: likes, error: likeError } = await supabase
    .from("post_engagements")
    .select("id", { count: "exact", head: true })
    .eq("post_id", postId)
    .eq("action", "like");
  const { count: shares, error: shareError } = await supabase
    .from("post_engagements")
    .select("id", { count: "exact", head: true })
    .eq("post_id", postId)
    .eq("action", "share");

  if (likeError || shareError) {
    return NextResponse.json({ error: "Could not load post engagement." }, { status: 503 });
  }

  return NextResponse.json({ likes: likes ?? 0, shares: shares ?? 0 });
}

export async function POST(request: Request) {
  const supabase = serviceClient();
  if (!supabase) {
    return NextResponse.json({ error: "Post engagement is not configured." }, { status: 503 });
  }

  const payload = (await request.json().catch(() => null)) as
    | { postId?: unknown; name?: unknown; email?: unknown; action?: unknown; liked?: unknown }
    | null;
  if (!payload) return NextResponse.json({ error: "Invalid request." }, { status: 400 });

  const postId = typeof payload.postId === "string" ? payload.postId.trim() : "";
  const name = typeof payload.name === "string" ? payload.name.trim() : "";
  const email = typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "";
  const action = payload.action;
  if (!POST_ID_RE.test(postId)) return NextResponse.json({ error: "Invalid post." }, { status: 400 });
  if (!name || name.length > 120) return NextResponse.json({ error: "Enter a name of 1 to 120 characters." }, { status: 400 });
  if (!EMAIL_RE.test(email) || email.length > 200) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  if (action !== "like" && action !== "share") return NextResponse.json({ error: "Invalid interaction." }, { status: 400 });
  if (action === "like" && typeof payload.liked !== "boolean") return NextResponse.json({ error: "Like state is required." }, { status: 400 });

  try {
    if ((await incrCounter(`post-engagement:${clientIp(request)}`, WINDOW_SECONDS)) > REQUEST_LIMIT) {
      return NextResponse.json({ error: "Too many interactions. Please try again later." }, { status: 429 });
    }
  } catch {
    // Database constraints still prevent duplicate likes if the counter is unavailable.
  }

  if (action === "like") {
    if (payload.liked) {
      const { error } = await supabase.from("post_engagements").upsert(
        { post_id: postId, visitor_name: name, visitor_email: email, action: "like" },
        { onConflict: "post_id,visitor_email,action", ignoreDuplicates: true },
      );
      if (error) return NextResponse.json({ error: "Could not save your like." }, { status: 503 });
    } else {
      const { error } = await supabase
        .from("post_engagements")
        .delete()
        .eq("post_id", postId)
        .eq("visitor_email", email)
        .eq("action", "like");
      if (error) return NextResponse.json({ error: "Could not remove your like." }, { status: 503 });
    }
  } else {
    const { error } = await supabase
      .from("post_engagements")
      .insert({ post_id: postId, visitor_name: name, visitor_email: email, action: "share" });
    if (error) return NextResponse.json({ error: "Could not record your share." }, { status: 503 });
  }

  const { count: likes, error: countError } = await supabase
    .from("post_engagements")
    .select("id", { count: "exact", head: true })
    .eq("post_id", postId)
    .eq("action", "like");
  const { count: shares, error: shareError } = await supabase
    .from("post_engagements")
    .select("id", { count: "exact", head: true })
    .eq("post_id", postId)
    .eq("action", "share");

  if (countError || shareError) return NextResponse.json({ error: "Interaction saved, but counts could not be refreshed." }, { status: 503 });
  return NextResponse.json({ likes: likes ?? 0, shares: shares ?? 0 });
}
