"use client";

import { useEffect, useLayoutEffect, useState } from "react";

/** Fired after any programmatic history change, so URL-derived state can follow. */
const URL_CHANGE_EVENT = "portfolio:urlchange";

let patched = false;

/**
 * Next's App Router updates the address bar with `history.pushState`, which
 * fires no event of its own — so a `<Link href="/?tab=projects">` click is
 * otherwise invisible to anything reading `location.search`. Wrapping it once
 * turns every client navigation (Link clicks, router.push, tab switches) into
 * something observable.
 */
function patchHistory() {
  if (patched || typeof window === "undefined") return;
  patched = true;

  const announce = () => window.dispatchEvent(new Event(URL_CHANGE_EVENT));

  const { pushState, replaceState } = window.history;

  window.history.pushState = function (...args: Parameters<History["pushState"]>) {
    const result = pushState.apply(this, args);
    announce();
    return result;
  };

  window.history.replaceState = function (...args: Parameters<History["replaceState"]>) {
    const result = replaceState.apply(this, args);
    announce();
    return result;
  };
}

// Layout effect on the client so the first read is committed before paint (no
// flash of the wrong highlight); plain effect on the server, where it is a no-op.
const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Reads `?tab=` from the address bar and keeps up with every navigation.
 *
 * Deliberately avoids `useSearchParams()`: that hook opts every component above
 * it out of static prerendering, which would strip the navigation out of the
 * prerendered HTML. This reads the value after mount instead, so the nav is
 * always in the static output and only its highlight arrives on hydration.
 */
export function useTabParam(): string | null {
  const [tab, setTab] = useState<string | null>(null);

  useIsomorphicLayoutEffect(() => {
    patchHistory();

    const read = () => setTab(new URLSearchParams(window.location.search).get("tab"));
    read();

    window.addEventListener("popstate", read);
    window.addEventListener(URL_CHANGE_EVENT, read);
    return () => {
      window.removeEventListener("popstate", read);
      window.removeEventListener(URL_CHANGE_EVENT, read);
    };
  }, []);

  return tab;
}
