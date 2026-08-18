import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

import { CONTENT_TAG } from "@/lib/content/getContent";
import { normalizeOverrides } from "@/lib/content/normalize";
import { StoreError, getStore, writeOverrides } from "@/lib/content/store";
import { hasSession } from "@/lib/me/auth";

/**
 * Saves edited content.
 *
 * The request body is untrusted even though it comes from the editor, so it
 * passes through `normalizeOverrides` before it is written — the store can only
 * ever hold a shape the site can render.
 */
export async function PUT(request: Request) {
  if (!(await hasSession())) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Expected a JSON content document." }, { status: 400 });
  }

  const overrides = normalizeOverrides(body);
  if (Object.keys(overrides).length === 0) {
    return NextResponse.json(
      { error: "Nothing recognisable to save — no known content domains in the request." },
      { status: 400 },
    );
  }

  try {
    await writeOverrides(overrides);
  } catch (error) {
    // StoreError messages are written for this audience; anything else is a bug.
    const message =
      error instanceof StoreError ? error.message : `Could not save: ${(error as Error).message}`;
    return NextResponse.json({ error: message }, { status: 503 });
  }

  // Two different caches, and a save has to clear both.
  //
  // The tag drops the cross-request read of the store. On its own that is not
  // enough: `/projects/<slug>` is prerendered, and its finished HTML sits in the
  // route cache — measured serving the old project name after a save. Every page
  // on this site is content, and they all sit under the root layout, so purging
  // from "/" down is exactly the blast radius of a content edit.
  revalidateTag(CONTENT_TAG);
  revalidatePath("/", "layout");

  return NextResponse.json({ ok: true, store: getStore().kind, content: overrides });
}
