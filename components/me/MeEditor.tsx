"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

import { AchievementsEditor } from "@/components/me/sections/AchievementsEditor";
import { InboxEditor } from "@/components/me/sections/InboxEditor";
import { JourneyEditor } from "@/components/me/sections/JourneyEditor";
import { MediaEditor } from "@/components/me/sections/MediaEditor";
import { PostsEditor } from "@/components/me/sections/PostsEditor";
import { ProfileEditor } from "@/components/me/sections/ProfileEditor";
import { ProjectsEditor } from "@/components/me/sections/ProjectsEditor";
import { SkillsEditor } from "@/components/me/sections/SkillsEditor";
import { WorkHistoryEditor } from "@/components/me/sections/WorkHistoryEditor";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import type { ContentDomain, SiteContent } from "@/lib/types";

/** What the server told us about where a save will go. */
export interface StoreInfo {
  kind: "local" | "redis" | "none";
  label: string;
  writable: boolean;
}

/**
 * Which pane is open.
 *
 * The inbox is a sibling of the content domains, not a ninth one: chat messages
 * aren't site content, so they never enter the overrides document, the `normalize`
 * pipeline, or the save bar. Keeping it out of `ContentDomain` is what enforces
 * that  -  `patch()` can't reach it, because the type says so.
 */
type Pane = ContentDomain | "inbox";

interface Section {
  id: Pane;
  label: string;
  icon: string;
  /** How many entries this domain holds, for the sidebar badge. */
  count: (content: SiteContent) => number | undefined;
}

const SECTIONS: Section[] = [
  { id: "profile", label: "Profile, bio & resume", icon: "UserRound", count: () => undefined },
  { id: "experience", label: "Work history", icon: "Briefcase", count: (c) => c.experience.length },
  { id: "projects", label: "Projects", icon: "FolderKanban", count: (c) => c.projects.length },
  { id: "posts", label: "Posts", icon: "Newspaper", count: (c) => c.posts.length },
  { id: "journey", label: "Journey", icon: "Route", count: (c) => c.journey.length },
  { id: "skills", label: "Skills", icon: "Wrench", count: (c) => c.skills.length },
  { id: "achievements", label: "Achievements", icon: "Trophy", count: (c) => c.achievements.length },
  { id: "media", label: "Media", icon: "Images", count: (c) => c.media.length },
  // Not content  -  the inbox counts its own rows, which live in Supabase.
  { id: "inbox", label: "Inbox", icon: "Inbox", count: () => undefined },
];

type SaveState =
  | { kind: "idle" }
  | { kind: "saving" }
  | { kind: "saved" }
  | { kind: "error"; message: string };

/**
 * The editor.
 *
 * Holds the whole content document in state and PUTs all of it on save  -  the
 * document is a few kilobytes, so per-field patching would add moving parts for
 * no real gain. What comes back from the server replaces local state, because the
 * server normalizes what it stores (slugs get generated, unnamed projects get
 * dropped): showing its version back is how the editor stays honest about what
 * was actually saved.
 */
export function MeEditor({
  initialContent,
  store,
  today,
}: {
  initialContent: SiteContent;
  store: StoreInfo;
  today: string;
}) {
  const router = useRouter();
  const [content, setContent] = useState<SiteContent>(initialContent);
  const [baseline, setBaseline] = useState(() => JSON.stringify(initialContent));
  const [active, setActive] = useState<Pane>("profile");
  const [save, setSave] = useState<SaveState>({ kind: "idle" });

  const dirty = useMemo(() => JSON.stringify(content) !== baseline, [content, baseline]);

  /** Replaces one domain, leaving the rest untouched. */
  const patch = useCallback(
    <K extends ContentDomain>(domain: K, value: SiteContent[K]) =>
      setContent((current) => ({ ...current, [domain]: value })),
    [],
  );

  const commit = useCallback(async () => {
    setSave({ kind: "saving" });
    try {
      const response = await fetch("/api/me/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(content),
      });
      const payload = (await response.json().catch(() => null)) as
        | { ok?: boolean; content?: SiteContent; error?: string }
        | null;

      if (!response.ok || !payload?.ok) {
        setSave({ kind: "error", message: payload?.error ?? `Save failed (HTTP ${response.status}).` });
        return;
      }

      if (payload.content) {
        setContent(payload.content);
        setBaseline(JSON.stringify(payload.content));
      } else {
        setBaseline(JSON.stringify(content));
      }
      setSave({ kind: "saved" });
      // The public pages are server-rendered from the store; drop their cache.
      router.refresh();
    } catch (cause) {
      setSave({ kind: "error", message: `Save failed: ${(cause as Error).message}` });
    }
  }, [content, router]);

  // Warn before losing unsaved edits. Only while dirty, so navigation is free
  // the rest of the time.
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  // Ctrl/Cmd+S saves, as in every other editor.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        if (dirty) void commit();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dirty, commit]);

  const signOut = async () => {
    await fetch("/api/me/auth", { method: "DELETE" });
    router.refresh();
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-28 pt-20 sm:px-6 md:pb-16">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text">Edit content</h1>
          <p className="mt-1 text-sm text-text-muted">
            Everything on the public site, editable. Placeholders stay placeholders until you replace
            them.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 py-2 text-sm font-medium text-text-muted transition-colors hover:text-text"
          >
            <Icon name="Eye" size={14} /> View site
          </Link>
          <button
            type="button"
            onClick={signOut}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 py-2 text-sm font-medium text-text-muted transition-colors hover:text-text"
          >
            <Icon name="X" size={14} /> Sign out
          </button>
        </div>
      </header>

      <StoreBanner store={store} />

      <div className="mt-5 grid gap-5 lg:grid-cols-[220px_1fr]">
        {/* Section switcher: a rail on desktop, a scrolling strip on mobile */}
        <nav aria-label="Content sections" className="lg:sticky lg:top-20 lg:self-start">
          <ul className="-mx-4 flex gap-1.5 overflow-x-auto px-4 no-scrollbar lg:mx-0 lg:flex-col lg:px-0">
            {SECTIONS.map((section) => {
              const count = section.count(content);
              const current = active === section.id;
              return (
                <li key={section.id} className="shrink-0 lg:shrink">
                  <button
                    type="button"
                    onClick={() => setActive(section.id)}
                    aria-current={current ? "true" : undefined}
                    className={cn(
                      "flex w-full items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                      current
                        ? "bg-accent-soft text-accent"
                        : "text-text-muted hover:bg-surface-2 hover:text-text",
                    )}
                  >
                    <Icon name={section.icon} size={15} />
                    <span className="flex-1 text-left">{section.label}</span>
                    {count !== undefined && (
                      <span className="text-xs text-text-faint">{count}</span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="min-w-0">
          {/*
            The inbox has nothing to save  -  replies send on Enter. So the bar only
            appears there when the content document itself has something pending,
            which is worth seeing from any pane.
          */}
          {(active !== "inbox" || dirty || save.kind === "error") && (
            <SaveBar dirty={dirty} save={save} writable={store.writable} onSave={commit} />
          )}

          <div className="mt-4 rounded-2xl border border-border bg-surface p-4 sm:p-6">
            {active === "profile" && (
              <ProfileEditor
                value={content.profile}
                onChange={(v) => patch("profile", v)}
                projects={content.projects}
              />
            )}
            {active === "experience" && (
              <WorkHistoryEditor
                value={content.experience}
                onChange={(v) => patch("experience", v)}
                projects={content.projects}
              />
            )}
            {active === "projects" && (
              <ProjectsEditor
                value={content.projects}
                onChange={(v) => patch("projects", v)}
                today={today}
              />
            )}
            {active === "posts" && (
              <PostsEditor
                value={content.posts}
                onChange={(v) => patch("posts", v)}
                profile={content.profile}
                projects={content.projects}
                today={today}
              />
            )}
            {active === "journey" && (
              <JourneyEditor
                value={content.journey}
                onChange={(v) => patch("journey", v)}
                projects={content.projects}
                today={today}
              />
            )}
            {active === "skills" && (
              <SkillsEditor value={content.skills} onChange={(v) => patch("skills", v)} />
            )}
            {active === "achievements" && (
              <AchievementsEditor
                value={content.achievements}
                onChange={(v) => patch("achievements", v)}
                today={today}
              />
            )}
            {active === "media" && (
              <MediaEditor value={content.media} onChange={(v) => patch("media", v)} today={today} />
            )}
            {active === "inbox" && <InboxEditor />}
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------- save bar -------------------------------- */

function SaveBar({
  dirty,
  save,
  writable,
  onSave,
}: {
  dirty: boolean;
  save: SaveState;
  writable: boolean;
  onSave: () => void;
}) {
  return (
    <div className="sticky top-16 z-30 -mx-4 border-b border-border bg-bg/90 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 lg:mx-0 lg:rounded-2xl lg:border lg:px-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="text-sm">
          {save.kind === "error" ? (
            <span className="flex items-start gap-1.5 text-rose">
              <Icon name="Circle" size={11} className="mt-1 shrink-0 fill-current" />
              {save.message}
            </span>
          ) : save.kind === "saving" ? (
            <span className="text-text-muted">Saving…</span>
          ) : dirty ? (
            <span className="text-amber">Unsaved changes</span>
          ) : save.kind === "saved" ? (
            <span className="flex items-center gap-1.5 text-success">
              <Icon name="CheckCircle2" size={14} /> Saved and live
            </span>
          ) : (
            <span className="text-text-faint">No changes</span>
          )}
        </p>

        <button
          type="button"
          onClick={onSave}
          disabled={!dirty || save.kind === "saving" || !writable}
          title={writable ? "Ctrl/Cmd + S" : "No content store is configured"}
          className="inline-flex items-center gap-1.5 rounded-full accent-gradient px-4 py-2 text-sm font-semibold text-accent-contrast transition-opacity hover:opacity-90 disabled:opacity-40"
        >
          <Icon name="Check" size={15} /> Save changes
        </button>
      </div>
    </div>
  );
}

/* ------------------------------ store banner ------------------------------ */

function StoreBanner({ store }: { store: StoreInfo }) {
  if (!store.writable) {
    return (
      <div className="mt-4 rounded-2xl border border-amber/30 bg-amber/10 p-4">
        <p className="flex items-center gap-1.5 text-sm font-semibold text-text">
          <Icon name="Circle" size={11} className="fill-current text-amber" />
          Saving is unavailable here
        </p>
        <p className="mt-1 text-sm text-text-muted">
          {store.label}. You can browse and draft changes, but nothing will persist until a store is
          configured  -  set <code className="text-text">KV_REST_API_URL</code> and{" "}
          <code className="text-text">KV_REST_API_TOKEN</code> (Vercel KV or Upstash; the free tier is
          enough). The README has the steps.
        </p>
      </div>
    );
  }

  return (
    <p className="mt-4 flex flex-wrap items-center gap-1.5 text-xs text-text-faint">
      <Icon name="Circle" size={9} className="fill-current text-success" />
      Saving to: {store.label}
      {store.kind === "local" && (
        <span className="text-text-muted">
           -  this file lives in the repo, so commit it to publish these edits.
        </span>
      )}
    </p>
  );
}
