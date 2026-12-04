"use client";

import {
  ImageField,
  ProjectSlugField,
  SwitchField,
  TagsField,
  TextArea,
  TextField,
} from "@/components/me/fields";
import { ListEditor } from "@/components/me/ListEditor";
import { blankMilestone } from "@/lib/me/blank";
import type { JourneyMilestone, Project } from "@/lib/types";

import { Row, SectionIntro } from "./Layout";

/**
 * The journey timeline  -  milestones on the Journey tab.
 *
 * "Current" marks the entry the timeline highlights as where you are now. More
 * than one is allowed by the type but reads as a mistake, so it's worth keeping to
 * a single entry.
 */
export function JourneyEditor({
  value,
  onChange,
  projects,
  today,
}: {
  value: JourneyMilestone[];
  onChange: (value: JourneyMilestone[]) => void;
  projects: Project[];
  today: string;
}) {
  return (
    <div>
      <SectionIntro title="Journey">
        The story in order. These render top to bottom exactly as listed, so oldest first usually reads
        best here.
      </SectionIntro>

      <ListEditor<JourneyMilestone>
        noun="milestones"
        items={value}
        onChange={onChange}
        create={() => blankMilestone(today)}
        title={(item) => item.title}
        subtitle={(item) => [item.year, item.current ? "current" : null].filter(Boolean).join(" · ")}
      >
        {(item, patch) => (
          <>
            <Row>
              <TextField
                label="Year"
                value={item.year}
                onChange={(year) => patch({ year })}
                hint="free text"
                placeholder="2025"
              />
              <TextField
                label="Title"
                value={item.title}
                onChange={(title) => patch({ title })}
                placeholder="What happened"
              />
            </Row>
            <TextArea
              label="Description"
              value={item.description}
              onChange={(description) => patch({ description })}
              rows={3}
              placeholder="A couple of sentences about this step."
            />
            <Row>
              <TagsField
                label="Tags"
                value={item.tags}
                onChange={(tags) => patch({ tags })}
                placeholder="Learning, Building…"
              />
              <ProjectSlugField
                label="Related project"
                value={item.projectSlug ?? ""}
                projects={projects}
                onChange={(projectSlug) => patch({ projectSlug: projectSlug || undefined })}
                hint="optional"
              />
            </Row>
            <ImageField
              label="Picture"
              value={item.image ?? ""}
              onChange={(image) => patch({ image: image || undefined })}
              hint="optional"
            />
            <Row>
              <TextField
                label="Picture alt text"
                value={item.imageAlt ?? ""}
                onChange={(imageAlt) => patch({ imageAlt: imageAlt || undefined })}
                placeholder="Describe the picture"
              />
              <SwitchField
                label="This is where I am now"
                checked={!!item.current}
                onChange={(current) => patch({ current: current || undefined })}
                hint="highlights the milestone"
              />
            </Row>
          </>
        )}
      </ListEditor>
    </div>
  );
}
