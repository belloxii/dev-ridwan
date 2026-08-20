/*
 * Generates all placeholder assets: SVG art into public/assets, plus the
 * public/favicon.ico raster fallback.
 * Abstract gradient / geometric art — deterministic, no external fetches.
 * Run: node scripts/generate-assets.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { deflateSync } from "node:zlib";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, "..", "public", "assets");
const PUBLIC = resolve(__dirname, "..", "public");
mkdirSync(OUT, { recursive: true });

// Small seeded PRNG so output is stable between runs.
function mulberry32(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PALETTES = [
  ["#634EF1", "#8B7AFF", "#E1486A"], // indigo / violet / rose
  ["#0EA5E9", "#6366F1", "#22D3EE"], // sky / indigo / cyan
  ["#10B981", "#0EA5E9", "#34D399"], // emerald / sky
  ["#F59E0B", "#EF4444", "#EC4899"], // amber / red / pink
  ["#8B5CF6", "#EC4899", "#F472B6"], // violet / pink
  ["#0F766E", "#14B8A6", "#22D3EE"], // teal
  ["#4F46E5", "#7C3AED", "#DB2777"], // indigo / purple / fuchsia
  ["#2563EB", "#3B82F6", "#60A5FA"], // blue
];

function esc(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/* --------------------------- abstract art tile --------------------------- */
function abstractArt({ w, h, seed, palette }) {
  const rnd = mulberry32(seed);
  const pal = palette || PALETTES[seed % PALETTES.length];
  const [c1, c2, c3] = pal;
  const gid = `g${seed}`;
  const angle = Math.floor(rnd() * 360);

  let blobs = "";
  const count = 3 + Math.floor(rnd() * 3);
  for (let i = 0; i < count; i++) {
    const cx = Math.floor(rnd() * w);
    const cy = Math.floor(rnd() * h);
    const r = Math.floor((0.18 + rnd() * 0.4) * Math.min(w, h));
    const col = [c1, c2, c3][i % 3];
    const op = (0.18 + rnd() * 0.30).toFixed(2);
    blobs += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${col}" opacity="${op}"/>`;
  }

  // a few thin geometric lines for structure
  let lines = "";
  const lineCount = 2 + Math.floor(rnd() * 3);
  for (let i = 0; i < lineCount; i++) {
    const y = Math.floor(rnd() * h);
    lines += `<line x1="0" y1="${y}" x2="${w}" y2="${Math.floor(rnd() * h)}" stroke="#ffffff" stroke-opacity="0.05" stroke-width="1.5"/>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none">
  <defs>
    <linearGradient id="${gid}" x1="0" y1="0" x2="${w}" y2="${h}" gradientTransform="rotate(${angle} ${w / 2} ${h / 2})">
      <stop offset="0" stop-color="${c1}"/>
      <stop offset="0.55" stop-color="${c2}"/>
      <stop offset="1" stop-color="${c3}"/>
    </linearGradient>
    <filter id="b${seed}" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="${Math.round(Math.min(w, h) / 22)}"/>
    </filter>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#${gid})"/>
  <g filter="url(#b${seed})">${blobs}</g>
  ${lines}
  <rect width="${w}" height="${h}" fill="#000000" opacity="0.06"/>
</svg>`;
}

/* ------------------------------- avatar ---------------------------------- */
function avatar(initials, seed) {
  const pal = PALETTES[seed % PALETTES.length];
  const s = 400;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" fill="none">
  <defs>
    <linearGradient id="av${seed}" x1="0" y1="0" x2="${s}" y2="${s}">
      <stop offset="0" stop-color="${pal[0]}"/>
      <stop offset="1" stop-color="${pal[1]}"/>
    </linearGradient>
  </defs>
  <rect width="${s}" height="${s}" rx="${s / 2}" fill="url(#av${seed})"/>
  <circle cx="${s * 0.7}" cy="${s * 0.28}" r="${s * 0.34}" fill="#ffffff" opacity="0.10"/>
  <circle cx="${s * 0.28}" cy="${s * 0.78}" r="${s * 0.30}" fill="#000000" opacity="0.08"/>
  <text x="50%" y="50%" dy="0.35em" font-family="ui-sans-serif,system-ui,sans-serif" font-size="${s * 0.4}" font-weight="700" fill="#ffffff" text-anchor="middle">${esc(initials)}</text>
</svg>`;
}

/* --------------------------- media placeholders -------------------------- */
function mediaTile({ seed, ratio }) {
  const w = 800;
  const h = Math.round(w / ratio);
  return abstractArt({ w, h, seed });
}

/* ------------------------------ favicon ---------------------------------- */
function favicon() {
  const s = 64;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" fill="none">
  <defs>
    <linearGradient id="fv" x1="0" y1="0" x2="${s}" y2="${s}">
      <stop offset="0" stop-color="#634EF1"/>
      <stop offset="1" stop-color="#E1486A"/>
    </linearGradient>
  </defs>
  <rect width="${s}" height="${s}" rx="16" fill="url(#fv)"/>
  <text x="50%" y="50%" dy="0.34em" font-family="ui-sans-serif,system-ui,sans-serif" font-size="38" font-weight="800" fill="#ffffff" text-anchor="middle">R</text>
</svg>`;
}

/* ---------------------------- favicon.ico -------------------------------- */
/**
 * Chrome requests `/favicon.ico` on every page load regardless of what
 * `<link rel="icon">` points at, so with no file there every request logs a 404.
 * This renders the same mark as `favicon()` to a real raster.
 *
 * The `.ico` wraps PNGs rather than the legacy BMP form — Windows has read that
 * since Vista and every current browser does too — and the PNGs are encoded with
 * `node:zlib` so this script keeps its promise of needing no image dependency.
 */

/**
 * A bold "R" as a 12×16 bitmask: stem, bowl with a counter, then a leg stepping
 * right. Hand-plotted because there is no font engine here and rasterizing one
 * glyph is cheaper than shipping one.
 */
const R_GLYPH = [
  "##########..",
  "##########..",
  "###....###..",
  "###....###..",
  "###....###..",
  "###....###..",
  "##########..",
  "##########..",
  "###..###....",
  "###..###....",
  "###...###...",
  "###...###...",
  "###....###..",
  "###....###..",
  "###.....###.",
  "###.....###.",
];

const ICO_FROM = [0x63, 0x4e, 0xf1]; // #634EF1, matching the SVG gradient
const ICO_TO = [0xe1, 0x48, 0x6a]; // #E1486A

/**
 * RGBA pixels for one square icon. Drawn at 4× and box-filtered down, which is
 * what gives the rounded corners and the glyph their antialiased edges.
 */
function iconPixels(size) {
  const ss = 4;
  const n = size * ss;
  const radius = n * 0.25; // rx=16 on a 64 viewBox, same as the SVG
  const unit = (0.72 * n) / R_GLYPH.length; // cap height ≈ 72% of the tile
  const glyphX = (n - 12 * unit) / 2;
  const glyphY = (n - R_GLYPH.length * unit) / 2;

  // Accumulate premultiplied, so transparent corners don't darken their edge.
  const acc = new Float64Array(size * size * 4);

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      // Rounded-rect test: clamp to the nearest corner circle's centre.
      const cx = Math.min(Math.max(x + 0.5, radius), n - radius);
      const cy = Math.min(Math.max(y + 0.5, radius), n - radius);
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      if (dx * dx + dy * dy > radius * radius) continue;

      let r;
      let g;
      let b;
      const gx = Math.floor((x - glyphX) / unit);
      const gy = Math.floor((y - glyphY) / unit);
      if (gy >= 0 && gy < R_GLYPH.length && gx >= 0 && gx < 12 && R_GLYPH[gy][gx] === "#") {
        r = 255;
        g = 255;
        b = 255;
      } else {
        // The SVG gradient runs corner to corner, so position along it is (x+y)/2n.
        const t = (x + y) / (2 * (n - 1));
        r = ICO_FROM[0] + (ICO_TO[0] - ICO_FROM[0]) * t;
        g = ICO_FROM[1] + (ICO_TO[1] - ICO_FROM[1]) * t;
        b = ICO_FROM[2] + (ICO_TO[2] - ICO_FROM[2]) * t;
      }

      const i = (Math.floor(y / ss) * size + Math.floor(x / ss)) * 4;
      acc[i] += r;
      acc[i + 1] += g;
      acc[i + 2] += b;
      acc[i + 3] += 255;
    }
  }

  const per = ss * ss;
  const out = Buffer.alloc(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const a = acc[i * 4 + 3];
    out[i * 4] = a ? Math.round(acc[i * 4] / (a / 255)) : 0;
    out[i * 4 + 1] = a ? Math.round(acc[i * 4 + 1] / (a / 255)) : 0;
    out[i * 4 + 2] = a ? Math.round(acc[i * 4 + 2] / (a / 255)) : 0;
    out[i * 4 + 3] = Math.round(a / per);
  }
  return out;
}

const CRC_TABLE = (() => {
  const table = new Int32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[i] = c;
  }
  return table;
})();

function crc32(buf) {
  let crc = -1;
  for (let i = 0; i < buf.length; i++) crc = CRC_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ -1) >>> 0;
}

function pngChunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([length, body, crc]);
}

function encodePng(size, rgba) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // 8 bits per channel
  ihdr[9] = 6; // truecolour with alpha
  // 10..12 stay 0: deflate, adaptive filtering, no interlace.

  // Filter type 0 (none) on every scanline — these are tiny, so the extra
  // compression a real encoder's filter search would find is not worth it.
  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    rgba.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  }

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", deflateSync(raw, { level: 9 })),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

/** Multi-size .ico: 16 for tab strips, 32 for bookmarks, 48 for Windows shortcuts. */
function faviconIco(sizes = [16, 32, 48]) {
  const pngs = sizes.map((size) => encodePng(size, iconPixels(size)));

  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // 1 = icon
  header.writeUInt16LE(sizes.length, 4);

  let offset = 6 + sizes.length * 16;
  const entries = sizes.map((size, i) => {
    const entry = Buffer.alloc(16);
    entry[0] = size === 256 ? 0 : size; // 0 means 256 in this field
    entry[1] = size === 256 ? 0 : size;
    entry[2] = 0; // palette size — 0 for truecolour
    entry[3] = 0; // reserved
    entry.writeUInt16LE(1, 4); // colour planes
    entry.writeUInt16LE(32, 6); // bits per pixel
    entry.writeUInt32LE(pngs[i].length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += pngs[i].length;
    return entry;
  });

  return Buffer.concat([header, ...entries, ...pngs]);
}

/* ----------------------------- no-image tile ----------------------------- */
/**
 * Deliberately plain, unlike the abstract art: this stands in for a picture that
 * hasn't been chosen yet (a blank image field in /me), so it should read as
 * "nothing here" rather than as content.
 */
function placeholderTile() {
  const w = 1200;
  const h = 750;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none">
  <rect width="${w}" height="${h}" fill="#E8E8EE"/>
  <g stroke="#B9B9C6" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none">
    <rect x="${w / 2 - 110}" y="${h / 2 - 130}" width="220" height="170" rx="18"/>
    <circle cx="${w / 2 - 50}" cy="${h / 2 - 78}" r="20"/>
    <path d="M${w / 2 - 102} ${h / 2 - 4} l70 -58 l58 48 l38 -28 l46 42"/>
  </g>
  <text x="50%" y="${h / 2 + 100}" font-family="ui-sans-serif,system-ui,sans-serif" font-size="34" font-weight="600" fill="#8C90A0" text-anchor="middle">No image yet</text>
</svg>`;
}

/* -------------------------------- OG image ------------------------------- */
function ogImage(name, headline) {
  const w = 1200;
  const h = 630;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none">
  <defs>
    <linearGradient id="og" x1="0" y1="0" x2="${w}" y2="${h}">
      <stop offset="0" stop-color="#0A0B10"/>
      <stop offset="1" stop-color="#171326"/>
    </linearGradient>
    <linearGradient id="ogaccent" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#634EF1"/>
      <stop offset="1" stop-color="#E1486A"/>
    </linearGradient>
    <filter id="ogb" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="60"/></filter>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#og)"/>
  <g filter="url(#ogb)">
    <circle cx="990" cy="120" r="240" fill="#634EF1" opacity="0.5"/>
    <circle cx="1080" cy="520" r="220" fill="#E1486A" opacity="0.35"/>
    <circle cx="160" cy="540" r="200" fill="#0EA5E9" opacity="0.25"/>
  </g>
  <circle cx="120" cy="120" r="12" fill="#34D399"/>
  <text x="150" y="128" font-family="ui-sans-serif,system-ui,sans-serif" font-size="26" font-weight="600" fill="#9EA3B8">Currently building</text>
  <text x="120" y="330" font-family="ui-sans-serif,system-ui,sans-serif" font-size="120" font-weight="800" fill="#ffffff">${esc(name)}</text>
  <text x="120" y="410" font-family="ui-sans-serif,system-ui,sans-serif" font-size="42" font-weight="600" fill="url(#ogaccent)">${esc(headline)}</text>
  <text x="120" y="470" font-family="ui-sans-serif,system-ui,sans-serif" font-size="30" font-weight="400" fill="#9EA3B8">A living social profile of what I build, learn and explore.</text>
</svg>`;
}

/* ------------------------------ write files ------------------------------ */
const files = {};

// Profile
files["avatar.svg"] = avatar("R", 6);
files["cover.svg"] = abstractArt({ w: 1600, h: 500, seed: 7, palette: PALETTES[6] });
files["og.svg"] = ogImage("Ridwan", "Builder • Product Thinker • Technologist");
files["favicon.svg"] = favicon();
files["placeholder.svg"] = placeholderTile();

// Project covers + galleries.
//
// Only projects with no live site to photograph. Everything else gets a real
// screenshot from `scripts/capture-shots.mjs` instead. Keep this list in step
// with the `.svg` covers in data/projects.ts — a .mjs script can't import .ts,
// so the two can't share a constant.
const projects = ["wale"];
projects.forEach((p, i) => {
  // 16:10 to match the `aspect-[16/10]` of ProjectCard and SidebarFeatured.
  files[`project-${p}.svg`] = abstractArt({ w: 1200, h: 750, seed: 20 + i * 7 });
  for (let g = 1; g <= 3; g++) {
    // 4:3 to match the `aspect-[4/3]` gallery cells in ProjectDetail.
    files[`project-${p}-${g}.svg`] = abstractArt({ w: 1200, h: 900, seed: 100 + i * 11 + g });
  }
});

// Post images — one per post that declares one, generated at the ratio that
// post claims in data/posts.ts so the tile isn't letterboxed.
const postRatios = { 1: 3 / 2, 2: 16 / 9, 3: 3 / 2 };
for (const [i, ratio] of Object.entries(postRatios)) {
  files[`post-${i}.svg`] = abstractArt({ w: 1200, h: Math.round(1200 / ratio), seed: 200 + Number(i) * 5 });
}

// Journey images — 16:9 to match `aspect-[16/9]` in JourneyTimeline.
for (let i = 1; i <= 4; i++) {
  files[`journey-${i}.svg`] = abstractArt({ w: 800, h: 450, seed: 300 + i * 9 });
}

// Media gallery — varied ratios. Must stay in step with `ratio` in data/media.ts.
const mediaRatios = [16 / 9, 4 / 3, 1, 3 / 4, 16 / 9, 4 / 5, 1, 3 / 2, 4 / 3, 16 / 9, 1, 4 / 3];
mediaRatios.forEach((r, i) => {
  files[`media-${i + 1}.svg`] = mediaTile({ seed: 400 + i * 6, ratio: r });
});

let count = 0;
for (const [name, svg] of Object.entries(files)) {
  writeFileSync(resolve(OUT, name), svg.trim() + "\n", "utf8");
  count++;
}
console.log(`Generated ${count} SVG assets in public/assets`);

// Served at /favicon.ico, so it sits at the public root rather than in assets/.
const ico = faviconIco();
writeFileSync(resolve(PUBLIC, "favicon.ico"), ico);
console.log(`Generated public/favicon.ico (${ico.length} bytes, 16/32/48px)`);
