import type { Project } from "@/lib/types";

/**
 * How a slug resolves to a project.
 *
 * Its own module so both the server routes and the client content context can
 * import it without either pulling in the other's dependencies — `next/cache`
 * must not reach the client bundle, and the defaults must not either.
 */
export function findProject(projects: Project[], slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}
