"use client";

import type { Project } from "@/lib/types";

import { FieldShell, inputClass, useFieldId } from "./FieldShell";

export interface ProjectSlugFieldProps {
  label: string;
  /** The stored slug. `""` means "not linked". */
  value: string;
  projects: Project[];
  onChange: (value: string) => void;
  hint?: string;
  emptyLabel?: string;
  className?: string;
}

/**
 * Picks a project by slug from the projects that actually exist.
 *
 * Several domains cross-reference a project (posts, milestones, work history,
 * the sidebar's featured card). Typing those slugs by hand is how they end up
 * pointing at nothing, so this offers only real ones  -  and if a stored slug no
 * longer matches a project, it keeps the value visible and flags it instead of
 * silently resetting the link.
 */
export function ProjectSlugField({
  label,
  value,
  projects,
  onChange,
  hint,
  emptyLabel = " -  not linked  - ",
  className,
}: ProjectSlugFieldProps) {
  const id = useFieldId();
  const missing = value !== "" && !projects.some((project) => project.slug === value);

  return (
    <FieldShell
      label={label}
      htmlFor={id}
      hint={hint}
      error={missing ? `No project has the slug "${value}"  -  this link won't render.` : undefined}
      className={className}
    >
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={inputClass(missing)}
      >
        <option value="">{emptyLabel}</option>
        {missing && <option value={value}>{value} (missing)</option>}
        {projects.map((project) => (
          <option key={project.slug} value={project.slug}>
            {project.name}  -  /{project.slug}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}
