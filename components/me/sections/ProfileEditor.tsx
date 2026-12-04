"use client";

import {
  FileField,
  IconField,
  ImageField,
  NumberField,
  ProjectSlugField,
  SwitchField,
  TextArea,
  TextField,
} from "@/components/me/fields";
import { ListEditor } from "@/components/me/ListEditor";
import { blankNowItem, blankSocial } from "@/lib/me/blank";
import type { NowItem, Profile, Project, SocialLink } from "@/lib/types";

import { Group, Row, SectionIntro } from "./Layout";

/**
 * Identity, bio, résumé, pictures, stats, "Now", socials and contact details.
 *
 * This is the domain that feeds the most places on the site  -  the header, the
 * sidebar, the About tab, the contact panel and the page metadata all read from
 * it  -  so each group notes where its fields actually surface.
 */
export function ProfileEditor({
  value,
  onChange,
  projects,
}: {
  value: Profile;
  onChange: (value: Profile) => void;
  projects: Project[];
}) {
  const patch = (changes: Partial<Profile>) => onChange({ ...value, ...changes });

  return (
    <div className="space-y-5">
      <SectionIntro title="Profile, bio & resume">
        Who you are, in the header and the About tab. Your name and bio also become the browser title
        and link previews.
      </SectionIntro>

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Name"
          value={value.name}
          onChange={(name) => patch({ name })}
          placeholder="Your full name"
        />
        <TextField
          label="Handle"
          value={value.handle}
          onChange={(handle) => patch({ handle })}
          hint="shown as-is"
          placeholder="@yourname"
        />
        <TextField
          label="Headline"
          value={value.headline}
          onChange={(headline) => patch({ headline })}
          hint="under your name"
          placeholder="Builder • Product Thinker"
          className="sm:col-span-2"
        />
        <TextField
          label="Location"
          value={value.location}
          onChange={(location) => patch({ location })}
          placeholder="City, Country"
        />
        <TextField
          label="Location flag"
          value={value.locationFlag}
          onChange={(locationFlag) => patch({ locationFlag })}
          hint="emoji, optional"
          placeholder="🇳🇬"
        />
        <TextField
          label="Status"
          value={value.status}
          onChange={(status) => patch({ status })}
          placeholder="Currently building"
        />
        <SwitchField
          label="Show the live status dot"
          checked={value.statusLive}
          onChange={(statusLive) => patch({ statusLive })}
          hint="pulsing green dot next to the status"
        />
      </div>

      <Group title="Bio" hint="The short one appears in the header and in link previews." className="mt-3 space-y-4">
        <TextArea
          label="Short bio"
          value={value.bio}
          onChange={(bio) => patch({ bio })}
          rows={3}
          hint="1–2 sentences"
          placeholder="What you build, in a sentence or two."
        />
        <TextArea
          label="Long bio"
          value={value.longBio}
          onChange={(longBio) => patch({ longBio })}
          rows={8}
          hint="About tab"
          placeholder="The fuller version  -  how you got here and what you care about."
        />
      </Group>

      <Group title="Pictures">
        <ImageField
          label="Avatar"
          value={value.avatar}
          onChange={(avatar) => patch({ avatar })}
          hint="square"
          aspect="aspect-square w-24"
        />
        <ImageField
          label="Cover"
          value={value.cover}
          onChange={(cover) => patch({ cover })}
          hint="wide banner"
          aspect="aspect-[3/1]"
        />
        <TextField
          label="Avatar alt text"
          value={value.avatarAlt}
          onChange={(avatarAlt) => patch({ avatarAlt })}
          hint="for screen readers"
          placeholder="Your name's profile picture"
          className="sm:col-span-2"
        />
      </Group>

      <Group
        title="Resume"
        hint="Leave the file empty and every Resume button disappears  -  nothing broken, just hidden."
      >
        <FileField
          label="Resume file or URL"
          value={value.resumeUrl ?? ""}
          onChange={(resumeUrl) => patch({ resumeUrl: resumeUrl || undefined })}
          hint="PDF"
          accept="application/pdf"
          className="sm:col-span-2"
        />
        <TextField
          label="Button label"
          value={value.resumeLabel ?? ""}
          onChange={(resumeLabel) => patch({ resumeLabel: resumeLabel || undefined })}
          hint='defaults to "Resume"'
          placeholder="Resume"
        />
      </Group>

      <Group
        title="Stats"
        hint="These sit right under your name, so they are the easiest numbers on the site to overstate. Count what you can point at."
        className="mt-3 grid gap-4 sm:grid-cols-3"
      >
        <NumberField
          label="Projects"
          value={value.stats.projects}
          onChange={(projectsCount) => patch({ stats: { ...value.stats, projects: projectsCount } })}
          min={0}
        />
        <NumberField
          label="Products"
          value={value.stats.products}
          onChange={(products) => patch({ stats: { ...value.stats, products } })}
          min={0}
        />
        <NumberField
          label="Collaborations"
          value={value.stats.collaborations}
          onChange={(collaborations) => patch({ stats: { ...value.stats, collaborations } })}
          min={0}
        />
        <NumberField
          label="Hackathons"
          value={value.stats.hackathons}
          onChange={(hackathons) => patch({ stats: { ...value.stats, hackathons } })}
          min={0}
        />
        <TextField
          label="Years building"
          value={value.stats.yearsBuilding}
          onChange={(yearsBuilding) => patch({ stats: { ...value.stats, yearsBuilding } })}
          hint="free text"
          placeholder="3+"
        />
      </Group>

      <Group title="Featured project" hint="The card in the desktop sidebar." className="mt-3">
        <ProjectSlugField
          label="Featured project"
          value={value.featuredProjectSlug}
          projects={projects}
          onChange={(featuredProjectSlug) => patch({ featuredProjectSlug })}
          emptyLabel=" -  no featured card  - "
        />
      </Group>

      <Group title="Now" hint="The what-I'm-doing-currently list in the sidebar and About tab." className="mt-3">
        <ListEditor<NowItem>
          noun="entries"
          items={value.now}
          onChange={(now) => patch({ now })}
          create={blankNowItem}
          title={(item) => item.value || item.label}
          subtitle={(item) => (item.value ? item.label : undefined)}
        >
          {(item, patchItem) => (
            <>
              <Row>
                <TextField
                  label="Label"
                  value={item.label}
                  onChange={(label) => patchItem({ label })}
                  placeholder="Building"
                />
                <TextField
                  label="Value"
                  value={item.value}
                  onChange={(itemValue) => patchItem({ value: itemValue })}
                  placeholder="Project name"
                />
              </Row>
              <Row>
                <TextField
                  label="Detail"
                  value={item.detail ?? ""}
                  onChange={(detail) => patchItem({ detail: detail || undefined })}
                  hint="optional"
                  placeholder="One line of context"
                />
                <IconField
                  label="Icon"
                  value={item.icon}
                  onChange={(icon) => patchItem({ icon })}
                />
              </Row>
            </>
          )}
        </ListEditor>
      </Group>

      <Group title="Social links" hint="Header, sidebar and contact panel." className="mt-3">
        <ListEditor<SocialLink>
          noun="links"
          items={value.socials}
          onChange={(socials) => patch({ socials })}
          create={blankSocial}
          title={(item) => item.label}
          subtitle={(item) => item.url || item.handle}
        >
          {(item, patchItem) => (
            <>
              <Row>
                <TextField
                  label="Label"
                  value={item.label}
                  onChange={(label) => patchItem({ label })}
                  placeholder="GitHub"
                />
                <TextField
                  label="Handle"
                  value={item.handle}
                  onChange={(handle) => patchItem({ handle })}
                  hint="displayed"
                  placeholder="@yourname"
                />
              </Row>
              <Row>
                <TextField
                  label="URL"
                  value={item.url}
                  onChange={(url) => patchItem({ url })}
                  type="url"
                  placeholder="https://github.com/yourname"
                />
                <IconField label="Icon" value={item.icon} onChange={(icon) => patchItem({ icon })} />
              </Row>
            </>
          )}
        </ListEditor>
      </Group>

      <Group title="Contact">
        <TextField
          label="Email"
          value={value.email}
          onChange={(email) => patch({ email })}
          type="email"
          hint="shown publicly"
          placeholder="you@example.com"
        />
        <TextField
          label="Availability"
          value={value.contact.availability}
          onChange={(availability) => patch({ contact: { ...value.contact, availability } })}
          placeholder="Open to collaborations"
        />
        <TextField
          label="Response time"
          value={value.contact.responseTime}
          onChange={(responseTime) => patch({ contact: { ...value.contact, responseTime } })}
          placeholder="Usually replies within a day"
        />
        <TextField
          label="Collaboration interests"
          value={value.contact.collaboration}
          onChange={(collaboration) => patch({ contact: { ...value.contact, collaboration } })}
          placeholder="Product building, hackathon teams"
        />
      </Group>
    </div>
  );
}
