import { NextResponse } from "next/server";

import { attemptLogin, clientIp, createSession, destroySession } from "@/lib/me/auth";

/** Sign in with the PIN. Rate limited per IP inside `attemptLogin`. */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { pin?: unknown } | null;

  const result = await attemptLogin(body?.pin, clientIp(request));
  if (!result.ok) {
    return NextResponse.json({ error: result.message }, { status: result.status });
  }

  await createSession();
  return NextResponse.json({ ok: true });
}

/** Sign out. Safe to call without a session — it just clears the cookie. */
export async function DELETE() {
  await destroySession();
  return NextResponse.json({ ok: true });
}
