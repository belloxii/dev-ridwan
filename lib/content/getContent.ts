/**
 * Reading content on the server.
 *
 * Two layers of caching, for two different problems:
 *
 *   `unstable_cache` — persists the store read *across* requests so the site
 *     isn't hitting the key-value store on every page view. Tagged, so saving
 *     from `/me` calls `revalidateTag(CONTENT_TAG)` and the next request sees
 *     the edit immediately.
 *
 *   `cache()` — dedupes *within* a single request, so the layout, the page and
 *     `generateMetadata` all share one read.
 */
import { unstable_cache } from "next/cache";
import { cache } from "react";

import { resolveContent } from "./normalize";
import { getStore, readOverrides } from "./store";
import type { SiteContent } from "@/lib/types";

/** Revalidation tag for every cached content read. */
export const CONTENT_TAG = "site-content";

const readCached = unstable_cache(readOverrides, ["site-content"], { tags: [CONTENT_TAG] });

export const getContent = cache(async (): Promise<SiteContent> => {
  // The local adapter reads a file on the same disk, so there is no round trip
  // worth saving — and caching it would mask a hand-edit to
  // `data/overrides.json` until the next save or restart. Keyed on the adapter
  // rather than on NODE_ENV, because `CONTENT_STORE=local` is a supported way to
  // run in production.
  const local = getStore().kind === "local";
  const overrides = local ? await readOverrides() : await readCached();
  return resolveContent(overrides);
});
