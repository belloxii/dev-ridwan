# dev-ridwan — Social profile portfolio

A personal portfolio built as a **living social profile** rather than a traditional
dev portfolio: a profile header, a stats row, a tabbed content area, and a post feed —
with its own visual identity (indigo→violet accent, rounded cards, soft shadows),
a light default theme and a polished dark mode.

Built with **Next.js 15 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**,
**Framer Motion** and **lucide-react**. One further runtime dependency,
**@supabase/supabase-js**, powers the live chat and is the only thing in here that talks to
a network service.

Content is editable from the site itself at [`/me`](#editing-content-at-me), behind a PIN,
and the contact section is [a real conversation](#the-chat) when Supabase is configured —
an honest demo form when it isn't.

---

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
```

Everything runs with **no configuration and no keys**. `.env.local` only turns on optional
extras — see [Environment variables, one by one](#environment-variables-one-by-one).

Other scripts:

```bash
npm run build      # production build
npm run start      # serve the production build
npm run lint       # eslint
npm run assets     # regenerate the placeholder artwork + favicon.ico
npm run shots      # re-capture screenshots of the live sites (needs Chrome + network)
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
  api/me/                 # auth (login / sign out), content (save), upload, chat (your inbox)
  api/chat/               # visitor side: resolve a conversation, send + poll messages

components/
  shell/ProfileShell      # wires tabs ↔ URL, holds the shared project modal
  profile/                # ProfileHeader, ProfileStats, NowCard, SidebarFeatured
  tabs/ProfileTabs        # sticky, scrollable, keyboard-navigable tab strip
  posts/                  # PostsFeed, PostCard, PostActions
  projects/               # ProjectsTab, ProjectCard, ProjectDetail
  about/ journey/ experience/ skills/ achievements/ media/
  contact/ContactSection  # the live chat, or an honest demo form when unconfigured
  chat/                   # ChatSection, ChatThread, ChatComposer, SignInPanel
  nav/                    # Navigation, MobileNavigation, ThemeToggle
  providers/              # ContentProvider (content to the client), MotionProvider
  ui/                     # Card, Tag, Avatar, IconButton, Modal, Section, StatPill, Icon, Field
  me/                     # the editor: PinGate, MeEditor, ListEditor, fields/, sections/

data/                     # ← default content (what a fresh install renders)
lib/
  content/                # store adapters, normalization, getContent
  me/                     # PIN auth, blank-entry factories
  chat/                   # Supabase clients (browser + service role), notifications, shared types
  types.ts                # the contract between the data layer and the UI
scripts/                  # generate-assets (SVG art), capture-shots (real screenshots)
supabase/schema.sql       # tables, RLS policies and triggers — run once in the SQL editor
public/assets/            # generated SVG art, plus shots/ — real screenshots of the live sites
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
- **Theme** is applied by an inline script before first paint (no flash) and stored under
  `portfolio-theme`. **Light is the default**, including for visitors whose OS is set to
  dark — a saved choice still wins, so anyone who has picked dark keeps it. The
  `<meta name="theme-color">` is updated on toggle, so browser chrome tracks the page
  rather than the OS.
- **Reduced motion** is respected twice over: CSS for transitions/keyframes, and
  `MotionConfig reducedMotion="user"` for Framer Motion's JS animations.
- **Without JavaScript** the page is still fully readable — a `<noscript>` rule reveals
  content that would otherwise wait for its entrance animation.

### Interactions are front-end demos — except the chat

Likes, bookmarks, comments and the Connect button are **local to your browser**
(React state + `localStorage`). Nothing counts them and nothing is sent anywhere.

The **contact section** is the one exception, and it has two honest states:

| | What visitors get | What they're told |
| --- | --- | --- |
| **No Supabase keys** (default) | A form with real client-side validation | Plainly, on submit: *"no message was actually sent"* |
| **Supabase configured** | A live chat — Google sign-in or name + email, messages stored, replies in real time | That their name, email and messages are stored |

So a fresh clone with an empty `.env.local` never claims a message reached anyone. See
[The chat](#the-chat) for how the live version works and
[Environment variables, one by one](#environment-variables-one-by-one) for the keys.

---

## Editing content at `/me`

Every content domain — bio, resume, work history, projects and their links, pictures,
descriptions, posts, journey, skills, achievements, media — is editable from the running
site at `/me`. No code edit, no redeploy.

A ninth section, **Inbox**, sits alongside them and holds the chat: conversations from the
public site, with replies. It isn't content — messages never enter the override document —
so replies send immediately rather than waiting for **Save changes**.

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

## The chat

With Supabase configured, the contact section becomes a real conversation and you read
and reply at **`/me` → Inbox**.

### How it works

| Who | Sends via | Sees new messages |
| --- | --- | --- |
| **Signed in with Google** | our API route | **Instantly** — a Supabase realtime subscription |
| **Guest** (name + email) | our API route | ~5s poll on their own conversation |
| **You**, in `/me` | our API route | ~5s poll, **plus** an email and WhatsApp ping |

Vercel's serverless functions can't hold a WebSocket, so realtime has to run
browser → Supabase directly. That single constraint shapes everything else. Two
identities are in play and they don't merge: a visitor is authenticated by Supabase,
while you are authenticated by the PIN gate, which Supabase knows nothing about
(`hasSession()` returns a bare boolean — no subject). So your side reads and writes
through the service role, server-side, and **polls rather than subscribing**: minting a
Supabase JWT for a session with no subject would mean another secret and a pile of
token-refresh code for exactly one user who gets a WhatsApp ping anyway.

Sends go through our own route even for signed-in visitors, who could insert straight
into Postgres under RLS. The insert is what triggers your email and WhatsApp ping, and a
browser writing directly to the database can't ping anybody. Realtime is for *receiving*,
which is where it's visible.

### Setting it up

1. **Create a project** at [supabase.com](https://supabase.com) — the free tier is plenty.
2. **Run the schema.** SQL Editor → paste [`supabase/schema.sql`](supabase/schema.sql) →
   run. This is not optional: it creates the two tables *and* the row-level security
   policies that are the only thing standing between one visitor and another's messages.
3. **Copy three keys** from Project Settings → API into `.env.local`:
   `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`.
4. **Turn on Google** (optional — guests work without it):
   - Google Cloud Console → APIs & Services → Credentials → **Create OAuth client ID** →
     *Web application*. Add Supabase's callback URL (shown in step 5) as an authorised
     redirect URI.
   - Supabase → Authentication → **Providers → Google** → paste the client ID and secret.
     **The client ID and secret go into Supabase, not into this app** — this codebase never
     sees them.
5. **Add your redirect URLs**: Supabase → Authentication → **URL Configuration** → Redirect
   URLs. Add `http://localhost:3000/**` and `https://your-domain/**`. Miss this and
   sign-in completes at Google and then has nowhere to come back to.
6. Optionally add the notification keys below, so you find out without watching `/me`.

### Security model, in one paragraph

The anon key is compiled into the browser bundle, which is fine: it can only do what the
RLS policies allow, and those allow a signed-in visitor to read and write **their own**
conversation and nothing else. Guests have no `auth.uid()` at all, so no policy can match
them — their rows are invisible to every anon-key client, including their own, and are
reachable only through our routes, authorised by a random token in their `localStorage`.
The service-role key bypasses RLS entirely, which is why it is server-only and why every
route that uses it does its own authorisation check. There is no `middleware.ts` in this
project, so each guard is explicit and in-handler.

### Limits, deliberately

Guest conversations: 3/hour/IP. Messages: 30/hour/IP through the API, and 20/minute per
conversation enforced by a database trigger. Message bodies cap at 4,000 characters. The
trigger, not the route, is what stops a flood — a browser writing directly to Postgres
never touches our rate limiter.

### What's honestly imperfect about it

- **Your side is ~5 seconds behind, not instant.** The visitor's side is true realtime.
  This is the deliberate trade described above; the email/WhatsApp ping is what actually
  gets your attention.
- **CallMeBot is an unofficial third-party relay.** That's why it never receives the
  message body. The official Meta Cloud API needs a Business account and an approved
  template — swappable later behind the same `notifyOwner()` call.
- **Guest emails are unverified by construction.** A name and an email box prove nothing.
  They're labelled *Unverified* in the inbox and rate-limited, but the address is not
  proven to exist. Google sign-ins are marked *Google* because that address is confirmed.
- **This stores other people's personal data** — name, email, message history — in your
  Supabase project. The composer says so in one line, which is the minimum. If the site
  gets real traffic, that deserves a proper privacy policy and a deletion path, not a
  caption. Deleting a conversation in the inbox does delete it, messages included.
- **Message text is not encrypted at rest beyond whatever Supabase provides**, and the
  service-role key can read everything. Treat the inbox as you'd treat any hosted mailbox.

---

## Environment variables, one by one

**Nothing here is required.** With an empty `.env.local` the site builds and runs
completely; the contact section shows its demo form. Each variable turns on exactly one
feature.

| Variable | What it unlocks | Where the value comes from |
| --- | --- | --- |
| *(none)* | The whole public site | Runs from committed defaults |
| `ME_PIN` | The `/me` editor | You choose it. **6+ characters** or the gate refuses to arm |
| `ME_SESSION_SECRET` | Signs the 12h session cookie | `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `KV_REST_API_URL` + `KV_REST_API_TOKEN` | Saving edits on the deployed site | Vercel dashboard → Storage → KV. **Injected automatically** — nothing to paste |
| `BLOB_READ_WRITE_TOKEN` | Uploading pictures / resume | Vercel dashboard → Storage → Blob → read/write token |
| `NEXT_PUBLIC_SUPABASE_URL` | The chat | supabase.com → your project → Settings → API → *Project URL* |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | The chat | Same page, *anon public*. Safe in the browser — RLS is what protects the data |
| `SUPABASE_SERVICE_ROLE_KEY` | Guest chat + your inbox | Same page, *service_role*. **Server-only. Never prefix it with `NEXT_PUBLIC_`** |
| `RESEND_API_KEY` | Email ping on a new message | [resend.com](https://resend.com) → API Keys. 3,000/month free, no domain needed |
| `NOTIFY_EMAIL_TO` | Where that email goes | Your own address |
| `NOTIFY_EMAIL_FROM` | Sending from your own domain | Optional. Defaults to Resend's shared sender, which **only delivers to the address you signed up with** |
| `CALLMEBOT_PHONE` | WhatsApp ping | Your number in full international form, e.g. `+2348101237991` |
| `CALLMEBOT_APIKEY` | WhatsApp ping | WhatsApp *"I allow callmebot to send me messages"* to **+34 644 51 95 23** — it replies with the key |
| `SITE_URL` | Absolute URLs in OG tags and notification emails | Optional. Detected from the Vercel deployment; set it for a custom domain. Falls back to `http://localhost:3000` |
| `CONTENT_STORE` | On-disk saves in production | Leave **empty** on Vercel — serverless disks are read-only or wiped |

Three things that trip people up:

- **Google sign-in needs no variable here.** Its client ID and secret live in the Supabase
  dashboard. See [Setting it up](#setting-it-up) above.
- **`NEXT_PUBLIC_*` are inlined at build time**, not read at runtime. On Vercel they must
  exist *before* the build — adding one afterwards does nothing until you redeploy.
- **Resend's default sender only reaches you.** `onboarding@resend.dev` needs no domain
  but delivers only to the account owner's own address, which is exactly enough for a
  notification to yourself. Verify a domain in Resend and set `NOTIFY_EMAIL_FROM` to send
  anywhere else.

### What the notifications do and don't carry

`New message from <name> — open /me`, and that's it. **The message text is never in a
notification.** CallMeBot is an unofficial third-party relay, so the less that travels
through it the better, and the same restraint applies to the email for consistency. Both
are debounced to at most one ping per conversation per 10 minutes, both fail silently, and
a broken provider can never lose a message — the write commits first.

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
| `stats` | `12 / 5 / 8 / 6 / 3+` — **invented. Set these to your real numbers** |
| `now` | What you're building / learning / exploring / open to |
| `socials` | **Real** — website, LinkedIn, X and WhatsApp all point at live profiles |
| `email` | **Empty on purpose** — no address was ever given, and guessing one would put a possibly-dead inbox in front of people. Nothing public renders it; fill it in if you want it back in the contact list |

**2. Other data files**

- `data/projects.ts` — Invo, Coopr8, Invo Data and SkillHub carry **real** live URLs and
  copy taken from what those sites actually say. Fields those sites can't tell me — your
  role, outcomes, lessons — are left **empty** rather than filled with plausible-sounding
  sentences. Wale has no live URL yet, so its links are still `#`. SkillHub's listed
  `Spring Boot` / `PostgreSQL` stack is inferred, not confirmed from the public site.
- `data/experience.ts` — all three entries are `sample: true`. Replace with real roles.
- `data/achievements.ts` — placeholder hackathons/programs/certifications. **Do not ship
  these as real credentials.**
- `data/posts.ts` — engagement counts (`likes`, `comments`, `shares`) are invented numbers.
- `data/journey.ts`, `data/skills.ts`, `data/media.ts` — review and make them yours.
  `data/media.ts` still points at generated abstract art.

**3. Site-level**

- `SITE_URL` — optional, and detected automatically on Vercel. Set it if you have a custom
  domain, so Open Graph images and notification links resolve. See
  [Environment variables](#environment-variables-one-by-one).
- `public/assets/shots/` — **real screenshots** of the four live sites, captured by
  `npm run shots` (see [Regenerating imagery](#regenerating-imagery)). Re-run it when
  those sites change.
- `public/assets/` — the remaining SVGs are generated abstract art. Replace with real
  screenshots and photos (keep the same paths, or update the `data/` references).
- `public/favicon.ico` — generated from the same mark as `assets/favicon.svg`. Browsers use
  the SVG; this covers the `/favicon.ico` path Chrome requests regardless.

### Regenerating imagery

```bash
npm run assets   # the generated SVG art — deterministic, no network
npm run shots    # real screenshots of the live sites, plus assets/og.png
```

`npm run shots` drives headless Chrome over the DevTools protocol — the same technique as
the browser test harness, so it adds no dependency — and needs network access and a Chrome
install. It writes PNGs to `public/assets/shots/`, which are **committed** like the
generated SVGs, so a clone never has to run it. Next.js indexes `public/` at server
startup, so restart `npm run dev` after adding files there.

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
