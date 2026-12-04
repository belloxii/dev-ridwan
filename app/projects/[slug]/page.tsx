import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getContent } from "@/lib/content/getContent";
import { findProject } from "@/lib/content/project";
import { ProjectDetail } from "@/components/projects/ProjectDetail";
import { Icon } from "@/components/ui/Icon";

/**
 * Prerender the projects that exist at build time  -  the common case, and the
 * fast one. `dynamicParams` is left at its default (`true`) so a project added
 * later through `/me` renders on demand instead of 404ing until the next
 * deploy; saving invalidates `CONTENT_TAG`, which regenerates these pages.
 */
export async function generateStaticParams() {
  const { projects } = await getContent();
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { projects, profile } = await getContent();
  const project = findProject(projects, slug);
  if (!project) return { title: "Project not found" };

  return {
    title: project.name,
    description: project.tagline,
    openGraph: {
      type: "article",
      title: `${project.name}  -  ${profile.name}`,
      description: project.tagline,
      images: [{ url: project.cover, alt: project.coverAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.name}  -  ${profile.name}`,
      description: project.tagline,
      images: [project.cover],
    },
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { projects } = await getContent();
  const project = findProject(projects, slug);
  if (!project) notFound();

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-24 pt-20 sm:px-6 md:pb-12">
      <Link
        href="/?tab=projects"
        className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-4 py-2 text-sm font-medium text-text-muted transition-colors hover:text-text"
      >
        <Icon name="ArrowLeft" size={15} /> Back to Projects
      </Link>

      <article className="overflow-hidden rounded-3xl border border-border bg-surface card-shadow">
        <ProjectDetail project={project} variant="page" />
      </article>
    </div>
  );
}
