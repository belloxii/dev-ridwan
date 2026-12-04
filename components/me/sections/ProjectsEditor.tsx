"use client";

import {
  IconField,
  ImageField,
  LinesField,
  MultiSelectField,
  SelectField,
  SwitchField,
  TagsField,
  TextArea,
  TextField,
} from "@/components/me/fields";
import { ListEditor } from "@/components/me/ListEditor";
import { PROJECT_CATEGORIES, PROJECT_STATUSES } from "@/lib/content/enums";
import { blankGalleryItem, blankProject, blankProjectLink } from "@/lib/me/blank";
import { slugify } from "@/lib/slugify";
import type { Project, ProjectGalleryItem, ProjectLink } from "@/lib/types";

import { Group, Row, SectionIntro } from "./Layout";

/**
 * Projects  -  the grid on the Projects tab and every `/projects/<slug>` page.
 *
 * The slug is the page's URL, which makes it the one field here with a
 * consequence outside the site: change it and any link anyone already has stops
 * working. It's editable anyway (a typo in a URL is worth fixing), but it says so,
 * and a collision with another project is flagged before it can be saved  -  two
 * projects sharing a slug would make one of them unreachable.
 */
export function ProjectsEditor({
  value,
  onChange,
  today,
}: {
  value: Project[];
  onChange: (value: Project[]) => void;
  today: string;
}) {
  return (
    <div>
      <SectionIntro title="Projects">
        Each project gets a card on the Projects tab and its own page at{" "}
        <code className="text-text-muted">/projects/&lt;slug&gt;</code>. Anything you leave empty is
        simply not rendered there.
      </SectionIntro>

      <ListEditor<Project>
        noun="projects"
        items={value}
        onChange={onChange}
        create={() => blankProject(value, today)}
        title={(item) => item.name}
        subtitle={(item) =>
          [`/projects/${item.slug}`, item.status, item.featured ? "featured" : null]
            .filter(Boolean)
            .join(" · ")
        }
      >
        {(item, patch, index) => {
          const duplicate = value.some((other, i) => i !== index && other.slug === item.slug);
          const drifted = item.slug !== slugify(item.slug);

          return (
            <>
              <Row>
                <TextField
                  label="Name"
                  value={item.name}
                  onChange={(name) => patch({ name })}
                  placeholder="Project name"
                />
                <TextField
                  label="Slug"
                  value={item.slug}
                  onChange={(slug) => patch({ slug })}
                  hint="the URL"
                  placeholder="my-project"
                  error={
                    duplicate
                      ? "Another project already uses this slug  -  one of them would become unreachable."
                      : drifted
                        ? "Only lowercase letters, numbers and dashes survive saving."
                        : undefined
                  }
                />
              </Row>
              <TextField
                label="Tagline"
                value={item.tagline}
                onChange={(tagline) => patch({ tagline })}
                hint="one line, on the card"
                placeholder="What it does, in a few words."
              />
              <TextArea
                label="Description"
                value={item.description}
                onChange={(description) => patch({ description })}
                rows={4}
                placeholder="The overview at the top of the project page."
              />
              <Row>
                <SelectField
                  label="Status"
                  value={item.status}
                  options={PROJECT_STATUSES}
                  onChange={(status) => patch({ status })}
                />
                <TextField
                  label="Date"
                  value={item.date}
                  onChange={(date) => patch({ date })}
                  hint="free text"
                  placeholder="2025"
                />
              </Row>
              <MultiSelectField
                label="Categories"
                value={item.category}
                options={PROJECT_CATEGORIES}
                onChange={(category) => patch({ category })}
                hint="drives the filter chips"
              />

              <Group title="Cover picture" className="mt-1 grid gap-4 sm:grid-cols-2">
                <ImageField
                  label="Cover"
                  value={item.cover}
                  onChange={(cover) => patch({ cover })}
                  aspect="aspect-[16/10]"
                />
                <TextField
                  label="Cover alt text"
                  value={item.coverAlt}
                  onChange={(coverAlt) => patch({ coverAlt })}
                  hint="for screen readers"
                  placeholder="Describe the picture"
                />
              </Group>

              <Group title="The story" className="mt-1 space-y-4">
                <TextArea
                  label="Problem"
                  value={item.problem}
                  onChange={(problem) => patch({ problem })}
                  rows={3}
                  placeholder="What wasn't working before this existed."
                />
                <TextArea
                  label="Solution"
                  value={item.solution}
                  onChange={(solution) => patch({ solution })}
                  rows={3}
                  placeholder="What you built about it."
                />
                <TextField
                  label="Your role"
                  value={item.role}
                  onChange={(role) => patch({ role })}
                  placeholder="Design, frontend, everything…"
                />
                <LinesField
                  label="Challenges"
                  value={item.challenges}
                  onChange={(challenges) => patch({ challenges })}
                  placeholder={"What was hard\nAnd what you did about it"}
                />
                <LinesField
                  label="Results"
                  value={item.results}
                  onChange={(results) => patch({ results })}
                  hint="one per line  -  only what you can point at"
                  placeholder={"Shipped in six weeks\nUsed by the pilot group"}
                />
                <LinesField
                  label="Lessons"
                  value={item.lessons}
                  onChange={(lessons) => patch({ lessons })}
                  placeholder={"What you'd do differently"}
                />
              </Group>

              <Group title="Links" hint="Live site, repository, demo video, write-up." className="mt-1">
                <ListEditor<ProjectLink>
                  noun="links"
                  items={item.links}
                  onChange={(links) => patch({ links })}
                  create={blankProjectLink}
                  title={(link) => link.label}
                  subtitle={(link) => link.url}
                >
                  {(link, patchLink) => (
                    <Row>
                      <TextField
                        label="Label"
                        value={link.label}
                        onChange={(label) => patchLink({ label })}
                        placeholder="Live site"
                      />
                      <TextField
                        label="URL"
                        value={link.url}
                        onChange={(url) => patchLink({ url })}
                        type="url"
                        placeholder="https://…"
                      />
                      <IconField
                        label="Icon"
                        value={link.icon ?? ""}
                        onChange={(icon) => patchLink({ icon: icon || undefined })}
                      />
                    </Row>
                  )}
                </ListEditor>
              </Group>

              <Group title="Gallery" hint="Extra pictures on the project page." className="mt-1">
                <ListEditor<ProjectGalleryItem>
                  noun="pictures"
                  items={item.gallery}
                  onChange={(gallery) => patch({ gallery })}
                  create={blankGalleryItem}
                  title={(shot) => shot.caption || shot.alt || shot.src}
                >
                  {(shot, patchShot) => (
                    <>
                      <ImageField
                        label="Picture"
                        value={shot.src}
                        onChange={(src) => patchShot({ src })}
                      />
                      <Row>
                        <TextField
                          label="Alt text"
                          value={shot.alt}
                          onChange={(alt) => patchShot({ alt })}
                          placeholder="Describe the picture"
                        />
                        <TextField
                          label="Caption"
                          value={shot.caption ?? ""}
                          onChange={(caption) => patchShot({ caption: caption || undefined })}
                          hint="optional"
                          placeholder="Shown under the picture"
                        />
                      </Row>
                    </>
                  )}
                </ListEditor>
              </Group>

              <Group title="Tags & placement" className="mt-1 grid gap-4 sm:grid-cols-2">
                <TagsField
                  label="Tech"
                  value={item.tech}
                  onChange={(tech) => patch({ tech })}
                  placeholder="Next.js, Postgres…"
                />
                <TagsField
                  label="Tags"
                  value={item.tags}
                  onChange={(tags) => patch({ tags })}
                  placeholder="Education, Mobile…"
                />
                <SwitchField
                  label="Feature this project"
                  checked={!!item.featured}
                  onChange={(featured) => patch({ featured: featured || undefined })}
                  hint="adds a “Featured” star to the card"
                  className="sm:col-span-2"
                />
              </Group>
            </>
          );
        }}
      </ListEditor>
    </div>
  );
}
