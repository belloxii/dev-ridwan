/*
 * Captures real screenshots of the live sites linked from data/projects.ts,
 * plus a raster og.png, into public/assets/shots/.
 *
 * Drives headless Chrome over the DevTools Protocol using Node's built-in
 * WebSocket and fetch, so this adds no dependency. The PNGs it writes are
 * committed alongside the generated SVG art — the site must build from a fresh
 * clone without network access.
 *
 * Run: node scripts/capture-shots.mjs
 *      node scripts/capture-shots.mjs invo coopr8      (subset, by slug)
 *
 * Sites change. Re-run this when one of them gets a redesign, and check the
 * output before committing: a screenshot is only an improvement if the page
 * actually rendered.
 */
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, "..", "public", "assets", "shots");
const ASSETS = resolve(__dirname, "..", "public", "assets");

const CHROME =
  process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const PORT = 9334;

/** Cover size — matches the `aspect-[16/10]` of ProjectCard / SidebarFeatured. */
const COVER = { width: 1200, height: 750 };
/** Gallery size — matches the `aspect-[4/3]` gallery cells in ProjectDetail. */
const FRAME = { width: 1200, height: 900 };

/**
 * Where to point the camera. `at` is a fraction of the scrollable range, so it
 * works without knowing any site's markup: 0 is the hero, 1 is the footer.
 * Three frames spread across the middle beat three shots of the same hero.
 */
const FRAME_POSITIONS = [0.3, 0.55, 0.8];

const TARGETS = [
  { slug: "invo", url: "https://www.invo.com.ng/" },
  { slug: "coopr8", url: "https://coopr8.invo.com.ng/" },
  { slug: "invo-data", url: "https://data.invo.com.ng/" },
  { slug: "skillhub", url: "https://skillhub-alpha.vercel.app/" },
];

const only = process.argv.slice(2);
const targets = only.length ? TARGETS.filter((t) => only.includes(t.slug)) : TARGETS;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ------------------------------- CDP client ------------------------------- */
class CDP {
  constructor(ws) {
    this.ws = ws;
    this.id = 0;
    this.pending = new Map();
    ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(ev.data);
      const entry = msg.id != null && this.pending.get(msg.id);
      if (!entry) return;
      this.pending.delete(msg.id);
      msg.error ? entry.reject(new Error(JSON.stringify(msg.error))) : entry.resolve(msg.result);
    });
  }
  static async connect(url) {
    const ws = new WebSocket(url);
    await new Promise((res, rej) => {
      ws.addEventListener("open", res, { once: true });
      ws.addEventListener("error", rej, { once: true });
    });
    return new CDP(ws);
  }
  send(method, params = {}, sessionId) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params, sessionId }));
      setTimeout(() => {
        if (this.pending.delete(id)) reject(new Error(`${method} timed out`));
      }, 45000);
    });
  }
}

let cdp, session;

async function evaluate(expression, awaitPromise = false) {
  const r = await cdp.send(
    "Runtime.evaluate",
    { expression, returnByValue: true, awaitPromise },
    session,
  );
  if (r.exceptionDetails) {
    throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  }
  return r.result.value;
}

async function setViewport({ width, height }) {
  await cdp.send(
    "Emulation.setDeviceMetricsOverride",
    { width, height, deviceScaleFactor: 1, mobile: false },
    session,
  );
}

/** Writes a viewport-sized PNG. Warns if the frame came out effectively blank. */
async function shoot(name) {
  const visible = await evaluate(VISIBLE_COUNT);
  const { data } = await cdp.send(
    "Page.captureScreenshot",
    { format: "png", captureBeyondViewport: false },
    session,
  );
  const bytes = Buffer.from(data, "base64");
  writeFileSync(join(OUT, name), bytes);
  if (visible < 8) {
    problems.push(`${name}: only ${visible} visible elements — the frame looks blank`);
  }
  return { bytes: bytes.length, visible };
}

/**
 * Resolves to the window that actually holds the page content: the top window
 * normally, or a same-origin iframe's window when a site frames its own app
 * (COOPR8 does exactly this — its React shell is one full-page iframe, so the
 * top document has five nodes and no text, and scrolling it does nothing).
 */
const CONTENT_WIN = `(() => {
  for (const f of document.querySelectorAll('iframe')) {
    try {
      const r = f.getBoundingClientRect();
      if (r.width > innerWidth * 0.8 && r.height > innerHeight * 0.8 && f.contentDocument) {
        return f.contentWindow;
      }
    } catch { /* cross-origin: not ours to read */ }
  }
  return window;
})()`;

/** Runs `body` with `w` bound to the content window. */
const inContent = (body) => `(() => { const w = ${CONTENT_WIN}; ${body} })()`;

/** Same, for an async body — pair with `evaluate(expr, true)`. */
const inContentAsync = (body) => `(async () => { const w = ${CONTENT_WIN}; ${body} })()`;

/**
 * Counts elements currently painted in the viewport.
 *
 * Every one of these sites reveals content on scroll by animating from
 * `opacity: 0`. When that animation doesn't run, the DOM is fully populated and
 * the page is nonetheless blank white — so node counts prove nothing and this
 * is the only honest check that a screenshot has anything in it.
 */
const VISIBLE_COUNT = inContent(`
  let n = 0;
  for (const el of w.document.body.querySelectorAll('*')) {
    const r = el.getBoundingClientRect();
    if (r.bottom < 0 || r.top > w.innerHeight || r.width < 4 || r.height < 4) continue;
    const cs = w.getComputedStyle(el);
    if (cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.05) continue;
    n++;
  }
  return n;`);

/**
 * A cheap signature of what the page currently looks like. Text length catches
 * typewriter effects mid-type; the visible count catches reveals mid-fade.
 */
const SIGNATURE = inContent(`
  let n = 0;
  for (const el of w.document.body.querySelectorAll('*')) {
    const r = el.getBoundingClientRect();
    if (r.bottom < 0 || r.top > w.innerHeight || r.width < 4 || r.height < 4) continue;
    const cs = w.getComputedStyle(el);
    if (cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.05) continue;
    n++;
  }
  return n + ':' + (w.document.body.innerText || '').length +
         ':' + w.document.documentElement.scrollHeight;`);

/**
 * Waits until the view stops changing, so a shot can't catch a half-finished
 * entrance. invo.com.ng types its headline out character by character and slides
 * its hero in from the left — a fixed sleep either cuts that off or wastes time.
 *
 * Returns false if it never settled (an animation that loops forever), in which
 * case the caller shoots anyway and the frame gets flagged.
 */
async function waitStable(maxMs = 14000) {
  let last = null;
  let repeats = 0;
  const deadline = Date.now() + maxMs;
  while (Date.now() < deadline) {
    let sig;
    try {
      sig = await evaluate(SIGNATURE);
    } catch {
      sig = null;
    }
    if (sig && sig === last) {
      if (++repeats >= 3) return true;
    } else {
      repeats = 0;
      last = sig;
    }
    await sleep(400);
  }
  return false;
}

/**
 * Scrolls the whole page in real, separately-rendered steps.
 *
 * A synchronous `for` loop calling `scrollTo` is useless here: it all runs in
 * one tick, the browser paints only the final position, and IntersectionObserver
 * never sees the steps in between — so nothing gets revealed. Awaiting a frame
 * between steps is the entire point.
 */
const scrollWalk = inContentAsync(`
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const h = w.document.documentElement.scrollHeight;
  for (let y = 0; y < h; y += Math.round(w.innerHeight * 0.6)) {
    w.scrollTo(0, y);
    await wait(120);
  }
  w.scrollTo(0, 0);
  await wait(400);
  return h;`);

/**
 * Loads a URL and waits for something to actually be on screen.
 *
 * Deliberately does not wait for `readyState === "complete"`: invo.com.ng holds
 * its load event open indefinitely while rendering perfectly well, so the only
 * trustworthy signal is content in the DOM.
 */
async function load(url) {
  await cdp.send("Page.navigate", { url }, session);
  const deadline = Date.now() + 30000;
  let painted = false;
  while (Date.now() < deadline) {
    try {
      const state = await evaluate(
        inContent(`const b = w.document.body;
          return { text: (b?.innerText || '').trim().length, nodes: b ? b.querySelectorAll('*').length : 0 };`),
      );
      if (state && (state.text > 60 || state.nodes > 40)) {
        painted = true;
        break;
      }
    } catch {
      /* mid-navigation */
    }
    await sleep(250);
  }
  // Let late images and webfonts land before anyone takes a picture.
  if (painted) await sleep(1500);
  return painted;
}

/* ------------------------------ browser boot ------------------------------ */
mkdirSync(OUT, { recursive: true });
const profileDir = mkdtempSync(join(tmpdir(), "cdp-shots-"));
const chrome = spawn(
  CHROME,
  [
    "--headless=new",
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${profileDir}`,
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-gpu",
    "--hide-scrollbars",
    "--force-device-scale-factor=1",
    "about:blank",
  ],
  { stdio: "ignore" },
);

async function shutdown(code) {
  try {
    chrome.kill();
  } catch {}
  await sleep(300);
  try {
    rmSync(profileDir, { recursive: true, force: true });
  } catch {}
  process.exit(code);
}

const written = [];
const problems = [];

try {
  let version;
  for (let i = 0; i < 60; i++) {
    try {
      version = await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json();
      break;
    } catch {
      await sleep(250);
    }
  }
  if (!version) throw new Error("chrome debugger never came up");

  cdp = await CDP.connect(version.webSocketDebuggerUrl);
  const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
  ({ sessionId: session } = await cdp.send("Target.attachToTarget", { targetId, flatten: true }));
  await cdp.send("Page.enable", {}, session);
  await cdp.send("Runtime.enable", {}, session);

  // Headless Chrome's default UA announces itself; some sites serve it
  // differently. Present as ordinary desktop Chrome instead.
  await cdp.send(
    "Emulation.setUserAgentOverride",
    {
      userAgent: version["User-Agent"].replace("HeadlessChrome", "Chrome"),
    },
    session,
  );
  // Deliberately no `prefers-reduced-motion` emulation. It seems like the right
  // thing for a stable screenshot, but every one of these sites reveals content
  // by animating up from `opacity: 0` — suppress the animation and the page
  // renders blank white. Let the animations run and wait for them instead.

  for (const target of targets) {
    console.log(`\n${target.slug}  ${target.url}`);
    await setViewport(COVER);

    const painted = await load(target.url);
    const finalUrl = await evaluate("location.href");
    if (finalUrl !== target.url) console.log(`  redirected to ${finalUrl}`);
    if (!painted) {
      problems.push(`${target.slug}: page never painted meaningful content`);
      console.log("  WARN  nothing rendered — skipping");
      continue;
    }

    // Cover first, before the scroll walk: walking away and back re-triggers
    // the hero's entrance on some of these sites, and a re-triggered animation
    // is exactly what we're trying not to photograph.
    if (!(await waitStable())) {
      problems.push(`${target.slug}: hero never settled — check ${target.slug}-cover.png by eye`);
    }

    const cover = await shoot(`${target.slug}-cover.png`);
    written.push([`${target.slug}-cover.png`, cover.bytes]);
    console.log(
      `  cover  ${COVER.width}x${COVER.height}  ${(cover.bytes / 1024).toFixed(0)} KB  ${cover.visible} visible`,
    );

    // Now walk the page so everything that reveals on scroll has revealed.
    await evaluate(scrollWalk, true);

    await setViewport(FRAME);
    await sleep(700);
    const maxScroll = await evaluate(
      inContent("return Math.max(0, w.document.documentElement.scrollHeight - w.innerHeight);"),
    );
    if (maxScroll < 300) {
      problems.push(
        `${target.slug}: only ${maxScroll}px of scroll below the fold — gallery frames will look alike`,
      );
    }

    for (let i = 0; i < FRAME_POSITIONS.length; i++) {
      const y = Math.round(maxScroll * FRAME_POSITIONS[i]);
      await evaluate(inContent(`w.scrollTo(0, ${y}); return 0;`));
      await waitStable(6000);
      const name = `${target.slug}-${i + 1}.png`;
      const shot = await shoot(name);
      written.push([name, shot.bytes]);
      console.log(
        `  frame ${i + 1}  y=${y}  ${(shot.bytes / 1024).toFixed(0)} KB  ${shot.visible} visible`,
      );
    }
  }

  // Raster OG image. Social platforms preview PNG far more reliably than SVG,
  // and the artwork already exists — this just photographs it.
  if (!only.length || only.includes("og")) {
    console.log("\nog.png");
    await setViewport({ width: 1200, height: 630 });
    await load(`file:///${resolve(ASSETS, "og.svg").replace(/\\/g, "/")}`);
    await sleep(600);
    const { data } = await cdp.send("Page.captureScreenshot", { format: "png" }, session);
    const bytes = Buffer.from(data, "base64");
    writeFileSync(resolve(ASSETS, "og.png"), bytes);
    console.log(`  og.png  1200x630  ${(bytes.length / 1024).toFixed(0)} KB`);
    written.push(["og.png", bytes.length]);
  }

  const total = written.reduce((sum, [, b]) => sum + b, 0);
  console.log(`\n${written.length} images, ${(total / 1024 / 1024).toFixed(2)} MB total`);
  if (problems.length) {
    console.log("\nProblems:");
    for (const p of problems) console.log(`  - ${p}`);
  }
  await shutdown(problems.length ? 1 : 0);
} catch (err) {
  console.error(`\nFAILED: ${err.message}`);
  await shutdown(1);
}
