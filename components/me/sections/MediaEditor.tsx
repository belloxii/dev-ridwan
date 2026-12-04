"use client";

import {
  ImageField,
  SelectField,
  TagsField,
  TextArea,
  TextField,
} from "@/components/me/fields";
import { ListEditor } from "@/components/me/ListEditor";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { MEDIA_TYPES } from "@/lib/content/enums";
import { blankMediaItem } from "@/lib/me/blank";
import type { MediaItem } from "@/lib/types";

import { Row, SectionIntro } from "./Layout";

/**
 * Media  -  the masonry gallery.
 *
 * The stored ratio is a plain number (width ÷ height) that keeps each tile's space
 * reserved before the picture loads, so it must match the file or the grid jumps.
 * Presets exist because nobody should have to type 1.7777777.
 */
export function MediaEditor({
  value,
  onChange,
  today,
}: {
  value: MediaItem[];
  onChange: (value: MediaItem[]) => void;
  today: string;
}) {
  return (
    <div>
      <SectionIntro title="Media">
        Screenshots, photos, certificates and demos. Each tile keeps its shape from the ratio below, so
        pick the one that matches the picture.
      </SectionIntro>

      <ListEditor<MediaItem>
        noun="items"
        items={value}
        onChange={onChange}
        create={() => blankMediaItem(value, today)}
        title={(item) => item.title}
        subtitle={(item) => [item.type, item.date].filter(Boolean).join(" · ")}
      >
        {(item, patch) => (
          <>
            <ImageField
              label="Picture"
              value={item.src}
              onChange={(src) => patch({ src })}
              aspect="aspect-[16/10]"
            />
            <Row>
              <TextField
                label="Title"
                value={item.title}
                onChange={(title) => patch({ title })}
                placeholder="What this shows"
              />
              <SelectField
                label="Type"
                value={item.type}
                options={MEDIA_TYPES}
                onChange={(type) => patch({ type })}
                hint="drives the filter chips"
              />
            </Row>
            <TextArea
              label="Caption"
              value={item.caption}
              onChange={(caption) => patch({ caption })}
              rows={2}
              hint="also the alt text"
              placeholder="One line about the picture."
            />
            <Row>
              <TextField
                label="Date"
                value={item.date}
                onChange={(date) => patch({ date })}
                hint="free text"
                placeholder="2025"
              />
              <TagsField
                label="Tags"
                value={item.tags}
                onChange={(tags) => patch({ tags })}
                placeholder="Building, Events…"
              />
            </Row>
            <RatioPicker value={item.ratio} onChange={(ratio) => patch({ ratio })} />
          </>
        )}
      </ListEditor>
    </div>
  );
}

const RATIO_PRESETS = [
  { label: "16:9", value: 16 / 9 },
  { label: "3:2", value: 3 / 2 },
  { label: "4:3", value: 4 / 3 },
  { label: "1:1", value: 1 },
  { label: "3:4", value: 3 / 4 },
  { label: "9:16", value: 9 / 16 },
] as const;

/**
 * Aspect ratio as buttons.
 *
 * A button group, not a `<select>`, so the shapes are all visible at once; a value
 * that came from somewhere else is reported as custom rather than being snapped to
 * the nearest preset behind the owner's back.
 */
function RatioPicker({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  const match = RATIO_PRESETS.find((preset) => Math.abs(preset.value - value) < 0.01);

  return (
    <div>
      <p className="mb-1.5 flex items-baseline justify-between gap-3 text-sm font-medium text-text">
        <span>Aspect ratio</span>
        <span className="text-xs font-normal text-text-faint">
          {match ? "width ÷ height" : `custom · ${value.toFixed(2)}`}
        </span>
      </p>
      <div role="group" aria-label="Aspect ratio" className="flex flex-wrap gap-1.5">
        {RATIO_PRESETS.map((preset) => {
          const selected = match?.label === preset.label;
          return (
            <button
              key={preset.label}
              type="button"
              onClick={() => onChange(preset.value)}
              aria-pressed={selected}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                selected
                  ? "border-accent/40 bg-accent-soft text-accent"
                  : "border-border bg-surface-2 text-text-muted hover:text-text",
              )}
            >
              {selected && <Icon name="Check" size={12} />}
              {preset.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
