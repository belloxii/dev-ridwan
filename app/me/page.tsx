import type { Metadata } from "next";

import { MeEditor } from "@/components/me/MeEditor";
import { PinGate } from "@/components/me/PinGate";
import { getContent } from "@/lib/content/getContent";
import { getStore } from "@/lib/content/store";
import { gateStatus, hasSession } from "@/lib/me/auth";

/**
 * The editor's front door.
 *
 * Kept out of search results, but it is reachable by URL — the PIN is the only
 * barrier. Without a session this renders the gate and nothing else: no editor,
 * no fields, and no way to reach a write endpoint (all three refuse without the
 * cookie).
 *
 * What it does still send is the site's content document, because the root layout
 * hands that to every page through `ContentProvider`. That is the same payload
 * `/` already ships to anyone — every field in it renders publicly — so it
 * discloses nothing, and keeping it out would mean splitting the app into two
 * root layouts to buy no confidentiality at all. The invariant that matters is
 * the one above: reading the editor and writing content both require the PIN.
 */
export const metadata: Metadata = {
  title: "Editor",
  robots: { index: false, follow: false },
};

/** Reads a cookie and the live store, so it can never be prerendered. */
export const dynamic = "force-dynamic";

export default async function MePage() {
  const gate = gateStatus();
  const signedIn = gate.armed && (await hasSession());

  if (!signedIn) {
    return <PinGate reason={gate.armed ? undefined : gate.reason} />;
  }

  const content = await getContent();
  const store = getStore();

  return (
    <MeEditor
      initialContent={content}
      store={{ kind: store.kind, label: store.label, writable: store.writable }}
      // Computed here rather than in the browser: new entries default their dates
      // from this, and the editor's factories must stay free of `Date.now()`.
      today={new Date().toISOString().slice(0, 10)}
    />
  );
}
