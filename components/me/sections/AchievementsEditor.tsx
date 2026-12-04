"use client";

import {
  IconField,
  SelectField,
  SwitchField,
  TextArea,
  TextField,
} from "@/components/me/fields";
import { ListEditor } from "@/components/me/ListEditor";
import { ACHIEVEMENT_KINDS } from "@/lib/content/enums";
import { blankAchievement } from "@/lib/me/blank";
import type { Achievement } from "@/lib/types";

import { Row, SectionIntro } from "./Layout";

/**
 * Achievements  -  the wall on the Achievements tab.
 *
 * The wall prints a "Sample" badge on any entry flagged as one, and says at the
 * top that those are placeholders. That switch is the difference between a
 * placeholder and a claim, so it stays prominent here.
 */
export function AchievementsEditor({
  value,
  onChange,
  today,
}: {
  value: Achievement[];
  onChange: (value: Achievement[]) => void;
  today: string;
}) {
  return (
    <div>
      <SectionIntro title="Achievements">
        Awards, programs, certifications and talks. Anything you haven&apos;t actually done yet belongs
        with <span className="font-medium text-text">Mark as sample</span> switched on  -  the wall then
        labels it as a placeholder instead of a claim.
      </SectionIntro>

      <ListEditor<Achievement>
        noun="achievements"
        items={value}
        onChange={onChange}
        create={() => blankAchievement(value, today)}
        title={(item) => item.title}
        subtitle={(item) =>
          [item.organization, item.date, item.sample ? "sample" : null].filter(Boolean).join(" · ")
        }
      >
        {(item, patch) => (
          <>
            <Row>
              <TextField
                label="Title"
                value={item.title}
                onChange={(title) => patch({ title })}
                placeholder="What you earned or did"
              />
              <TextField
                label="Organization"
                value={item.organization}
                onChange={(organization) => patch({ organization })}
                placeholder="Who it was with"
              />
            </Row>
            <Row>
              <SelectField
                label="Kind"
                value={item.kind}
                options={ACHIEVEMENT_KINDS}
                onChange={(kind) => patch({ kind })}
                hint="drives the icon group"
              />
              <TextField
                label="Date"
                value={item.date}
                onChange={(date) => patch({ date })}
                hint="free text"
                placeholder="2025"
              />
            </Row>
            <TextArea
              label="Description"
              value={item.description}
              onChange={(description) => patch({ description })}
              rows={3}
              placeholder="What it was and what you did."
            />
            <Row>
              <TextField
                label="Link"
                value={item.url ?? ""}
                onChange={(url) => patch({ url: url || undefined })}
                type="url"
                hint="optional  -  proof or write-up"
                placeholder="https://…"
              />
              <IconField label="Icon" value={item.icon} onChange={(icon) => patch({ icon })} />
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
