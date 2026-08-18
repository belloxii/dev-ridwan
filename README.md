# dev-ridwan — Social profile portfolio

A personal portfolio built as a **living social profile** rather than a traditional
dev portfolio: a profile header, a stats row, a tabbed content area, and a post feed —
with its own visual identity (indigo→violet accent, rounded cards, soft shadows),
a light default theme and a polished dark mode.

Built with **Next.js 15 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**,
**Framer Motion** and **lucide-react** — and no other runtime dependencies.

Content is editable from the site itself at [`/me`](#editing-content-at-me), behind a PIN.

---

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
```

Other scripts:

```bash
npm run build      # production build
npm run start      # serve the production build
npm run lint       # eslint
node scripts/generate-assets.mjs   # regenerate the placeholder SVG artwork
```

---

## How it's organised

```
app/
  layout.tsx              # fonts, theme script, nav, SEO / OG / Twitter metadata
  page.tsx                # home — reads ?tab= on the server, renders the shell
  not-found.tsx           # 404
  globals.css             # design tokens (light + dark), utilities, reduced-motion
  projects/[slug]/page.tsx# deep-linkable project pages (prerendered, per-project metadata)
  me/page.tsx             # the content editor, behind the PIN gate
  api/me/                 # auth (login / sign out), content (save), upload (pictures, resume)

components/
  shell/ProfileShell      # wires tabs ↔ URL, holds the shared project modal
  profile/                # ProfileHeader, ProfileStats, NowCard, SidebarFeatured
  tabs/ProfileTabs        # sticky, scrollable, keyboard-navigable tab strip
  posts/                  # PostsFeed, PostCard, PostActions
  projects/               # ProjectsTab, ProjectCard, ProjectDetail
  about/ journey/ experience/ skills/ achievements/ media/
  contact/ContactSection  # validated demo form
  nav/                    # Navigation, MobileNavigation, ThemeToggle
  providers/              # ContentProvider (content to the client), MotionProvider
  ui/                     # Card, Tag, Avatar, IconButton, Modal, Section, StatPill, Icon
  me/                     # the editor: PinGate, MeEditor, ListEditor, fields/, sections/

data/                     # ← default content (what a fresh install renders)
lib/
  content/                # store adapters, normalization, getContent
  me/                     # PIN auth, blank-entry factories
  types.ts                # the contract between the data layer and the UI
public/assets/            # 51 generated placeholder SVGs
```

### Content is data, not markup

Nothing personal is hardcoded in JSX. Every component renders from a typed object, and
`lib/types.ts` is the contract between the data layer and the UI.

Content is resolved **per request** in three steps:

1. `data/*.ts` — the defaults, committed to the repo.
2. An **override document** from the store, holding only what `/me` has edited.
3. `lib/content/normalize.ts` merges the two and coerces the result into shape.

Step 3 is the trust boundary: a malformed or half-edited document can't break the public
site — unknown fields are dropped, enums are clamped to their unions, and a cleared image
falls back to a neutral placeholder tile. An empty store and a fresh clone render
identically.

| File | Holds |
| --- | --- |
| `data/profile.ts` | **Identity, stats, "Now", socials, contact** — the main file to edit |
| `data/posts.ts` | Feed posts (7 types, 3 visual layouts) |
| `data/projects.ts` | Projects |
| `data/journey.ts` | Timeline milestones |
| `data/experience.ts` | Experience entries |
| `data/skills.ts` | Skill clusters |
| `data/achievements.ts` | Achievements wall |
| `data/media.ts` | Gallery items |
| `data/tabs.ts` | Which tabs exist, and their order — structure, so not editable at `/me` |

---

## Behaviour worth knowing

- **Tabs** write to `?tab=…`, so every section is shareable and browser back/forward
  works. The active tab is resolved **on the server**, so its content is in the HTML —
  crawlable, and readable before JavaScript runs. Clicks switch instantly via optimistic
  state (no full reload); the default tab (`posts`) keeps the URL clean.
- **Projects** open in a modal from anywhere (feed, grid, timeline, sidebar) *and* have a
  real page at `/projects/<slug>` for deep links and SEO. Those pages are prerendered for
  the projects that exist at build time; a project added later at `/me` renders on demand
  instead of 404ing until the next deploy. Unknown slugs 404.
- **Theme** is applied by an inline script before first paint (no flash), stored under
  `portfolio-theme`, and falls back to the OS preference.
- **Reduced motion** is respected twice over: CSS for transitions/keyframes, and
  `MotionConfig reducedMotion="user"` for Framer Motion's JS animations.
- **Without JavaScript** the page is still fully readable — a `<noscript>` rule reveals
  content that would otherwise wait for its entrance animation.

### Interactions are front-end demos

Likes, bookmarks, comments and the Connect button are **local to your browser**
(React state + `localStorage`). The contact form does **real client-side validation**
and then says so explicitly — it does not send email, and nothing is claimed to reach a
server. The handlers are small and isolated, so dropping in a real API later is
straightforward.

---

## Editing content at `/me`

Every content domain — bio, resume, work history, projects and their links, pictures,
descriptions, posts, journey, skills, achievements, media — is editable from the running
site at `/me`. No code edit, no redeploy.

### 1. Set a PIN

```bash
cp .env.example .env.local
```

Then fill in two values:

| Variable | What it is |
| --- | --- |
| `ME_PIN` | What you type at `/me`. **Minimum 6 characters** — the gate refuses to arm below that. |
| `ME_SESSION_SECRET` | Signs the 12-hour session cookie. `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |

Restart the dev server. `/me` now asks for the PIN; nothing else about the site changes.

Neither variable is `NEXT_PUBLIC_`, so the PIN never enters the browser bundle. Login is
compared in constant time, rate limited to **5 attempts per 15 minutes per IP**, and the
session cookie is `httpOnly` + `sameSite=lax` + signed — a forged one is rejected.

### 2. Choose where saves go

| | Where edits are stored | Good for |
| --- | --- | --- |
| **No store configured** | `data/overrides.json` on disk, in dev only. A deployed site **refuses to save** and says so. | Trying it out locally |
| **`KV_REST_API_URL` + `KV_REST_API_TOKEN`** | A key-value store, over its REST API | Editing the deployed site from any device |
| **`CONTENT_STORE=local`** | `data/overrides.json`, in production too | A VPS or container with a writable, persistent disk |

The third is opt-in because serverless filesystems are read-only or ephemeral — defaulting to it there would
fail at save time instead of at startup. On a host where the disk does persist, it works and edits are live.

For the second: create a **Vercel KV** store in the dashboard and those two variables are
injected into your project automatically — nothing to paste. Connecting **Upstash**
directly works the same way (Console → your database → REST API); so does the
`UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` pair. The free tier is far more than
a personal site needs. The editor names the active store on screen, so it is never
ambiguous whether a save will persist.

Content is one JSON document, so a key-value store is the right shape — no schema, no
migrations, no SQL driver, and the store is reached over plain `fetch` rather than a client
library.

### 3. Local vs deployed

Saving locally writes `data/overrides.json`, which lives **in the repo** — so those edits
reach the deployed site by committing that file, exactly like editing `data/*.ts` by hand.
Saving on a deployed site with a store configured is live immediately: the save drops the
content read cache *and* the rendered-page cache from `/` down, so the next request —
including the prerendered `/projects/<slug>` pages — regenerates. Both are needed; the tag
alone leaves already-rendered project pages serving their old HTML.

### 4. Pictures and the resume

Every picture field takes a URL or a path, and has an **Upload** button beside it.

- **With `BLOB_READ_WRITE_TOKEN`** (Vercel dashboard → Storage → Blob → read/write token):
  uploads go to blob storage and work everywhere immediately.
- **Without it, in local dev**: uploads are written to `public/uploads/`. ⚠️ **That folder is
  part of the repo — an uploaded picture only appears on your deployed site once you commit
  it.** The editor says so after each upload.
- **Without it, on a deployed site**: there is nowhere to put the file, so the upload is
  refused with a message telling you to paste a URL instead. It does not pretend to store
  anything.

Images ≤ 5 MB (PNG, JPEG, WebP, GIF, AVIF), documents ≤ 10 MB (PDF). SVG upload is
deliberately not allowed: the image optimizer runs with `dangerouslyAllowSVG`, and a file
served straight from `/uploads` would bypass its CSP. Paste a URL if you need vector art.

### What the editor will not do

It never invents content. New entries start blank or obviously placeholder, the **Sample**
switch on work history and achievements keeps a placeholder visibly labelled as one, and
the post like/comment/share numbers are marked in the editor as decoration — nothing on the
site counts them.

### Honest limitations

- A PIN plus a signed cookie plus rate limiting is reasonable for a personal content
  editor, but it is **single-factor with no recovery**. Anyone who learns the PIN can edit
  the site's content. Don't reuse a PIN you use elsewhere.
- `/me` is `noindex` and absent from the nav, but it is **reachable by URL** — the PIN is
  the only barrier, not secrecy.
- Editing the deployed site **requires provisioning a store**. Until then production reads
  the committed defaults and refuses saves explicitly rather than discarding them silently.
- Changing a project's **slug** changes its URL, and any link anyone already has to the old
  one will 404. The editor warns, and blocks two projects sharing a slug.

---

## Replace these with your real information

Everything below is a deliberate placeholder. **No employment, company, award, metric,
user count or testimonial here is real** — sample entries are labelled *Sample* in the
UI, and the Experience and Achievements tabs carry a visible disclaimer.

Either edit the files below, or set a PIN and do all of it at [`/me`](#editing-content-at-me).

**1. `data/profile.ts` — start here**

| Field | Currently |
| --- | --- |
| `name`, `handle` | `Ridwan`, `@ridwan` |
| `headline`, `bio`, `longBio` | Placeholder copy — rewrite in your voice |
| `location`, `locationFlag`, `status` | `Nigeria`, `🇳🇬`, `Currently building` |
| `avatar`, `cover` | Generated SVGs — swap for real images |
| `resumeUrl` | Unset — every Resume button stays hidden until you add a PDF |
| `stats` | `12 / 5 / 8 / 6 / 3+` — **set these to your real numbers** |
| `now` | What you're building / learning / exploring / open to |
| `socials` | URLs all point at bare `github.com`, `linkedin.com`, `x.com` |
| `email` | `hello@example.com` (and the `mailto:` in `socials`) |

**2. Other data files**

- `data/projects.ts` — SkillHub and Wale use your real concepts, but all `links` are `"#"`
  placeholders, and `results`/`lessons` are illustrative. `atlas`, `loop`, `signal`, `mesh`
  are invented filler named "(sample)" — delete or replace them.
- `data/experience.ts` — all three entries are `sample: true`. Replace with real roles.
- `data/achievements.ts` — placeholder hackathons/programs/certifications. **Do not ship
  these as real credentials.**
- `data/posts.ts` — engagement counts (`likes`, `comments`, `shares`) are invented numbers.
- `data/journey.ts`, `data/skills.ts`, `data/media.ts` — review and make them yours.

**3. Site-level**

- `app/layout.tsx` — `SITE_URL` is `https://example.com`; set your real domain so
  Open Graph and Twitter image URLs resolve.
- `public/assets/` — all 51 files are generated abstract SVGs. Replace with real
  screenshots and photos (keep the same paths, or update the `data/` references).
- `/assets/og.svg` — a PNG or JPG usually previews more reliably across platforms.

---

## Notes

- All imagery is local, so nothing breaks offline. `next.config.ts` enables
  `dangerouslyAllowSVG` for the image optimizer, sandboxed by a strict CSP.
- Fonts (Inter + Sora) are fetched at build time by `next/font` and self-hosted, so the
  first build needs network access.
- Dates render from a fixed reference date in `lib/postMeta.ts`, keeping server and
  client output identical.
- On some cold loads Chrome may log *"…cover.svg&w=3840… was preloaded but not used"*.
  That's the browser's preload scanner fetching the `src` fallback of the cover (a `fill`
  image, so Next.js points `src` at the largest candidate) before layout has resolved
  `sizes` — a race inside Next.js's responsive-image handling, not a bug here. It costs
  nothing today because the optimizer passes SVG through unchanged; the `sizes` hints are
  accurate, so real raster covers will pick the right candidate.
