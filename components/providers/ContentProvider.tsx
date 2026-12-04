"use client";

import { createContext, useContext, useMemo } from "react";

import { findProject } from "@/lib/content/project";
import type { Project, SiteContent } from "@/lib/types";

export interface ContentValue extends SiteContent {
  /** Resolves a slug against the current project list. */
  getProject: (slug: string) => Project | undefined;
}

const ContentContext = createContext<ContentValue | null>(null);

/**
 * Carries the resolved site content from the server layout down to every
 * component that renders it.
 *
 * Components used to import `@/data/*` directly, which baked content into the
 * bundle at build time. Reading it from here instead is what makes `/me` edits
 * appear without a rebuild.
 */
export function ContentProvider({
  content,
  children,
}: {
  content: SiteContent;
  children: React.ReactNode;
}) {
  const value = useMemo<ContentValue>(
    () => ({ ...content, getProject: (slug: string) => findProject(content.projects, slug) }),
    [content],
  );

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent(): ContentValue {
  const value = useContext(ContentContext);
  if (!value) {
    throw new Error(
      "useContent() was called outside <ContentProvider>. Every page renders inside the root " +
        "layout, which provides it  -  a component reaching this error is probably being rendered " +
        "in isolation.",
    );
  }
  return value;
}
