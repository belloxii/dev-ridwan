import { ProfileShell } from "@/components/shell/ProfileShell";
import { tabs, DEFAULT_TAB } from "@/data/tabs";

const tabIds = new Set(tabs.map((t) => t.id));

/**
 * Reading `searchParams` here makes the page server-rendered per request, which
 * is deliberate: the active tab's content ends up in the HTML, so every tab URL
 * is crawlable and readable before JavaScript runs.
 */
export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[] }>;
}) {
  const { tab } = await searchParams;
  const requested = Array.isArray(tab) ? tab[0] : tab;
  const initialTab = requested && tabIds.has(requested) ? requested : DEFAULT_TAB;

  return <ProfileShell initialTab={initialTab} />;
}
