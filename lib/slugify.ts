/**
 * URL-safe identifier from arbitrary text.
 *
 * Lives on its own so the editor can import it without pulling in the
 * normalization layer (and, through it, a second copy of all default content
 * into the client bundle).
 */
export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

/**
 * `slugify`, but guaranteed not to collide with anything in `taken`.
 * Disambiguates with a counter rather than a timestamp or random suffix, so the
 * result is deterministic — the project's SSR-stability rule applies here too.
 */
export function uniqueSlug(base: string, taken: Iterable<string>, fallback = "item"): string {
  const seen = new Set(taken);
  const root = slugify(base) || fallback;
  let candidate = root;
  let suffix = 2;
  while (seen.has(candidate)) candidate = `${root}-${suffix++}`;
  return candidate;
}
