"use client";

import {
  ImageField,
  NumberField,
  ProjectSlugField,
  SelectField,
  SwitchField,
  TagsField,
  TextArea,
  TextField,
} from "@/components/me/fields";
import { ListEditor } from "@/components/me/ListEditor";
import { POST_TYPES, POST_VISUALS } from "@/lib/content/enums";
import { blankPost, blankPostImage } from "@/lib/me/blank";
import type { Post, PostImage, Profile, Project } from "@/lib/types";

import { Group, Row, SectionIntro } from "./Layout";

/**
 * Posts  -  the feed on the home tab.
 *
 * Two things here are worth knowing before typing. Each post stores its own
 * author details, copied from your profile when it was created, so renaming
 * yourself later does not rewrite old posts. And the like/comment/share numbers
 * are decoration: nothing on the site counts them, so treat them as part of the
 * post's design rather than as engagement.
 */
export function PostsEditor({
  value,
  onChange,
  profile,
  projects,
  today,
}: {
  value: Post[];
  onChange: (value: Post[]) => void;
  profile: Profile;
  projects: Project[];
  today: string;
}) {
  return (
    <div>
      <SectionIntro title="Posts">
        The feed. Newest first is the convention  -  the list renders in this order, it isn&apos;t sorted
        by date.
      </SectionIntro>

      <ListEditor<Post>
        noun="posts"
        items={value}
        onChange={onChange}
        create={() => blankPost(profile, value, today)}
        title={(item) => item.text.split("\n")[0]?.slice(0, 70) ?? ""}
        subtitle={(item) => [item.date, item.type].filter(Boolean).join(" · ")}
      >
        {(item, patch) => (
          <>
            <TextArea
              label="Text"
              value={item.text}
              onChange={(text) => patch({ text })}
              rows={6}
              hint="blank lines make paragraphs"
              placeholder="What you want to say."
            />
            <Row>
              <SelectField
                label="Type"
                value={item.type}
                options={POST_TYPES}
                onChange={(type) => patch({ type })}
                hint="badge on the post"
              />
              <SelectField
                label="Layout"
                value={item.visual}
                options={POST_VISUALS}
                onChange={(visual) => patch({ visual })}
                hint="text, image or project card"
              />
            </Row>
            <Row>
              <TextField
                label="Date"
                value={item.date}
                onChange={(date) => patch({ date })}
                type="date"
                hint="YYYY-MM-DD"
              />
              <ProjectSlugField
                label="Related project"
                value={item.projectSlug ?? ""}
                projects={projects}
                onChange={(projectSlug) => patch({ projectSlug: projectSlug || undefined })}
                hint={item.visual === "project" ? "required by the project layout" : "optional"}
              />
            </Row>
            <TagsField
              label="Tags"
              value={item.tags}
              onChange={(tags) => patch({ tags })}
              placeholder="Building, Learning…"
            />

            <Group
              title="Pictures"
              hint={item.visual === "image" ? undefined : "Only shown when the layout is “image”."}
              className="mt-1"
            >
              <ListEditor<PostImage>
                noun="pictures"
                items={item.images ?? []}
                onChange={(images) => patch({ images: images.length ? images : undefined })}
                create={blankPostImage}
                title={(image) => image.alt || image.src}
              >
                {(image, patchImage) => (
                  <>
                    <ImageField
                      label="Picture"
                      value={image.src}
                      onChange={(src) => patchImage({ src })}
                    />
                    <Row>
                      <TextField
                        label="Alt text"
                        value={image.alt}
                        onChange={(alt) => patchImage({ alt })}
                        placeholder="Describe the picture"
                      />
                      <NumberField
                        label="Aspect ratio"
                        value={image.ratio ?? 16 / 9}
                        onChange={(ratio) => patchImage({ ratio })}
                        hint="width ÷ height"
                        min={0.2}
                        max={5}
                        step={0.01}
                      />
                    </Row>
                  </>
                )}
              </ListEditor>
            </Group>

            <Group
              title="Counts"
              hint="Decoration only  -  nothing on the site counts these. Zeros are honest."
              className="mt-1 grid gap-4 sm:grid-cols-3"
            >
              <NumberField
                label="Likes"
                value={item.likes}
                onChange={(likes) => patch({ likes })}
                min={0}
              />
              <NumberField
                label="Comments"
                value={item.comments}
                onChange={(comments) => patch({ comments })}
                min={0}
              />
              <NumberField
                label="Shares"
                value={item.shares}
                onChange={(shares) => patch({ shares })}
                min={0}
              />
            </Group>

            <Group
              title="Attribution"
              hint="Copied from your profile when the post was created; editing your profile won't change it."
            >
              <TextField
                label="Author"
                value={item.author}
                onChange={(author) => patch({ author })}
              />
              <TextField
                label="Author handle"
                value={item.authorHandle}
                onChange={(authorHandle) => patch({ authorHandle })}
              />
              <ImageField
                label="Author avatar"
                value={item.authorAvatar}
                onChange={(authorAvatar) => patch({ authorAvatar })}
                aspect="aspect-square w-20"
                className="sm:col-span-2"
              />
              <SwitchField
                label="Highlight this post"
                checked={!!item.featured}
                onChange={(featured) => patch({ featured: featured || undefined })}
                hint="accent border in the feed"
                className="sm:col-span-2"
              />
            </Group>
          </>
        )}
      </ListEditor>
    </div>
  );
}
