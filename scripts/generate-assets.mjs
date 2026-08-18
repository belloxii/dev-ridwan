/*
 * Generates all SVG placeholder assets into public/assets.
 * Abstract gradient / geometric art — deterministic, no external fetches.
 * Run: node scripts/generate-assets.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, "..", "public", "assets");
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
function abstractArt({ w, h, seed, label = "", palette }) {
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

  const labelSvg = label
    ? `<text x="${w / 2}" y="${h / 2 + 8}" font-family="ui-sans-serif,system-ui,sans-serif" font-size="${Math.round(Math.min(w, h) / 9)}" font-weight="700" fill="#ffffff" fill-opacity="0.92" text-anchor="middle" letter-spacing="0.5">${esc(label)}</text>`
    : "";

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
  ${labelSvg}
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
function mediaTile({ seed, label, ratio }) {
  const w = 800;
  const h = Math.round(w / ratio);
  return abstractArt({ w, h, seed, label });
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

// Project covers + galleries
const projects = ["skillhub", "wale", "atlas", "loop", "signal", "mesh"];
projects.forEach((p, i) => {
  files[`project-${p}.svg`] = abstractArt({ w: 1200, h: 750, seed: 20 + i * 7, label: "" });
  for (let g = 1; g <= 3; g++) {
    files[`project-${p}-${g}.svg`] = abstractArt({ w: 1200, h: 800, seed: 100 + i * 11 + g, label: "" });
  }
});

// Post images
for (let i = 1; i <= 6; i++) {
  files[`post-${i}.svg`] = abstractArt({ w: 1200, h: 800, seed: 200 + i * 5 });
}

// Journey images
for (let i = 1; i <= 4; i++) {
  files[`journey-${i}.svg`] = abstractArt({ w: 800, h: 600, seed: 300 + i * 9 });
}

// Media gallery — varied ratios
const mediaRatios = [16 / 9, 4 / 3, 1, 3 / 4, 16 / 9, 4 / 5, 1, 3 / 2, 4 / 3, 16 / 9, 1, 4 / 3];
mediaRatios.forEach((r, i) => {
  files[`media-${i + 1}.svg`] = mediaTile({ seed: 400 + i * 6, label: "", ratio: r });
});

let count = 0;
for (const [name, svg] of Object.entries(files)) {
  writeFileSync(resolve(OUT, name), svg.trim() + "\n", "utf8");
  count++;
}
console.log(`Generated ${count} SVG assets in public/assets`);
