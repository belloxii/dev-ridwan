"use client";

import {
  LinesField,
  ProjectSlugField,
  SelectField,
  SwitchField,
  TagsField,
  TextArea,
  TextField,
} from "@/components/me/fields";
import { ListEditor } from "@/components/me/ListEditor";
import { EXPERIENCE_TYPES } from "@/lib/content/enums";
import { blankExperience } from "@/lib/me/blank";
import type { ExperienceEntry, Project } from "@/lib/types";

import { Row, SectionIntro } from "./Layout";

/**
 * Work history  -  the Experience list in the About tab.
 *
 * Entries render in the order shown here, so newest first is usually what you
 * want. `sample` is the honesty switch: the timeline prints a "Sample" badge for
 * a flagged entry, so a placeholder stays visibly a placeholder instead of
 * passing as real history.
 */
export function WorkHistoryEditor({
  value,
  onChange,
  projects,
}: {
  value: ExperienceEntry[];
  onChange: (value: ExperienceEntry[]) => void;
  projects: Project[];
}) {
  return (
    <div>
      <SectionIntro title="Work history">
        Roles, communities and self-directed work. Order matters  -  the list renders top to bottom, so
        put the most recent first.
      </SectionIntro>

      <ListEditor<ExperienceEntry>
        noun="entries"
        items={value}
        onChange={onChange}
        create={blankExperience}
        title={(item) => [item.role, item.organization].filter(Boolean).join(" · ")}
        subtitle={(item) => [item.period, item.sample ? "sample" : null].filter(Boolean).join("  -  ")}
      >
        {(item, patch) => (
          <>
            <Row>
              <TextField
                label="Organization"
                value={item.organization}
                onChange={(organization) => patch({ organization })}
                placeholder="Company, community or “Independent”"
              />
              <TextField
                label="Role"
                value={item.role}
                onChange={(role) => patch({ role })}
                placeholder="What you did there"
              />
            </Row>
            <Row>
              <TextField
                label="Period"
                value={item.period}
                onChange={(period) => patch({ period })}
                hint="free text"
                placeholder="2023  -  Present"
              />
              <SelectField
                label="Type"
                value={item.type}
                options={EXPERIENCE_TYPES}
                onChange={(type) => patch({ type })}
                hint="drives the badge"
              />
            </Row>
            <TextArea
              label="Description"
              value={item.description}
              onChange={(description) => patch({ description })}
              rows={3}
              placeholder="What the work was, in a couple of sentences."
            />
            <LinesField
              label="Highlights"
              value={item.achievements}
              onChange={(achievements) => patch({ achievements })}
              rows={4}
              placeholder={"Shipped the thing\nGrew it to N users"}
            />
            <Row>
              <TagsField
                label="Skills"
                value={item.skills}
                onChange={(skills) => patch({ skills })}
                placeholder="React, product design…"
              />
              <ProjectSlugField
                label="Related project"
                value={item.projectSlug ?? ""}
                projects={projects}
                onChange={(projectSlug) => patch({ projectSlug: projectSlug || undefined })}
                hint="optional"
              />
            </Row>
            <SwitchField
              label="Mark as sample"
              checked={!!item.sample}
              onChange={(sample) => patch({ sample: sample || undefined })}
              hint="adds a “Sample” badge on the live site"
            />
          </>
        )}
      </ListEditor>
    </div>
  );
}
