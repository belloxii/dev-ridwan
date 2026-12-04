"use client";

import { IconField, TagsField, TextArea, TextField } from "@/components/me/fields";
import { ListEditor } from "@/components/me/ListEditor";
import { blankSkillCluster } from "@/lib/me/blank";
import type { SkillCluster } from "@/lib/types";

import { Row, SectionIntro } from "./Layout";

/** Skill clusters  -  the grouped grid on the About tab. */
export function SkillsEditor({
  value,
  onChange,
}: {
  value: SkillCluster[];
  onChange: (value: SkillCluster[]) => void;
}) {
  return (
    <div>
      <SectionIntro title="Skills">
        Grouped by area rather than listed flat, so each cluster needs a name and the skills inside it.
      </SectionIntro>

      <ListEditor<SkillCluster>
        noun="clusters"
        items={value}
        onChange={onChange}
        create={blankSkillCluster}
        title={(item) => item.name}
        subtitle={(item) => (item.skills.length ? item.skills.join(", ") : undefined)}
      >
        {(item, patch) => (
          <>
            <Row>
              <TextField
                label="Cluster name"
                value={item.name}
                onChange={(name) => patch({ name })}
                placeholder="Product & Design"
              />
              <IconField label="Icon" value={item.icon} onChange={(icon) => patch({ icon })} />
            </Row>
            <TextArea
              label="Description"
              value={item.description}
              onChange={(description) => patch({ description })}
              rows={2}
              placeholder="One line about this area."
            />
            <TagsField
              label="Skills"
              value={item.skills}
              onChange={(skills) => patch({ skills })}
              placeholder="Type a skill and press Enter"
            />
          </>
        )}
      </ListEditor>
    </div>
  );
}
