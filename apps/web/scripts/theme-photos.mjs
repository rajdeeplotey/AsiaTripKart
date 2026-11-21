// Travel by theme (homepage, components/home/travel-by-theme): one photo per theme slot, every theme but Honeymoon.
// Reads scripts/theme-photos.json — one entry per slot, each a Pexels photo opened and checked by eye (place stated on
// its page, no watermark, logo or text, no deity statue as subject, not used elsewhere on the site) — and writes:
//   public/images/themes/<theme>/<slot>-<pexels id>.webp   WebP q88, cropped to the frame's shape around `crop` (fractions):
//       panel  2400 × 1600 (3:2): a trip panel of a theme with 2–3 trips. The panel is drawn as tall as the stage
//              (≤ 760px) × the photo's shape, ≤ ~1140 × 760 including the hover widening, and as a 390 × 300 strip
//              on phones; this is twice that.
//       single 3840 × 1520: the only panel of a theme (one trip, or Cruises' full-width photo), up to 1920 × 760.
//       arch   450 × 666 (2:3): the ring's arch card, up to 150 × 222 on desktop (3×).
//   components/home/travel-by-theme/theme-photos.json   src, alt, size and focal point (in the export) per slot
//   public/images/themes/<theme>/CREDITS.md             what it shows, location, photographer, source, licence
// Originals are kept in scripts/theme-photos/originals/ (downloaded from Pexels when missing).
// Run:  node scripts/theme-photos.mjs [theme ...]   (no themes: all of them)
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
// sharp ships with Next.js (it powers next/image), so it is resolved from there rather than added as a dependency.
const sharp = require(require.resolve('sharp', { paths: [path.dirname(require.resolve('next/package.json'))] }));
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

const SIZES = { panel: [2400, 1600], single: [3840, 1520], arch: [450, 666] };
const spec = JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'theme-photos.json'), 'utf8'));
const only = process.argv.slice(2);
const origDir = path.join(root, 'scripts', 'theme-photos', 'originals');
const dataFile = path.join(root, 'components', 'home', 'travel-by-theme', 'theme-photos.json');
fs.mkdirSync(origDir, { recursive: true });
const data = fs.existsSync(dataFile) ? JSON.parse(fs.readFileSync(dataFile, 'utf8')) : {};

async function original(p) {
  const file = path.join(origDir, `${p.theme}-${p.slot}-${p.id}.jpg`);
  if (!fs.existsSync(file)) {
    const res = await fetch(`https://images.pexels.com/photos/${p.id}/pexels-photo-${p.id}.jpeg`);
    if (!res.ok) throw new Error(`${p.theme}/${p.slot}: HTTP ${res.status}`);
    fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  }
  return file;
}

/** The largest window of the given shape that fits the photo, centred on `c` (fractions) and clamped to the edges. */
function window(W, H, ratio, c) {
  let w = W, h = Math.round(W / ratio);
  if (h > H) { h = H; w = Math.round(H * ratio); }
  const left = Math.min(W - w, Math.max(0, Math.round(c.cx * W - w / 2)));
  const top = Math.min(H - h, Math.max(0, Math.round(c.cy * H - h / 2)));
  return { left, top, width: w, height: h };
}

const themes = [...new Set(spec.map((p) => p.theme))].filter((t) => !only.length || only.includes(t));
for (const theme of themes) {
  const outDir = path.join(root, 'public', 'images', 'themes', theme);
  fs.mkdirSync(outDir, { recursive: true });
  data[theme] = {};
  const entries = spec.filter((p) => p.theme === theme);
  for (const p of entries) {
    const buf = await sharp(await original(p)).rotate().toBuffer();
    const { width: W, height: H } = await sharp(buf).metadata();
    const [ow, oh] = SIZES[p.size];
    const win = window(W, H, ow / oh, p.crop ?? { cx: 0.5, cy: 0.5 });
    if (win.width < ow) console.warn(`${theme}/${p.slot}: only ${win.width}px wide before scaling to ${ow}`);
    // The Pexels id in the name gives a new photo a new URL, so no image cache serves the old one; the slot's previous
    // file is removed.
    const name = `${p.slot}-${p.id}.webp`;
    const prev = new RegExp(`^${p.slot}(-\\d+)?\\.webp$`);
    for (const old of fs.readdirSync(outDir)) if (old !== name && prev.test(old)) fs.unlinkSync(path.join(outDir, old));
    await sharp(buf).extract(win).resize(ow, oh).webp({ quality: 88 }).toFile(path.join(outDir, name));
    data[theme][p.slot] = {
      src: `/images/themes/${theme}/${name}`,
      alt: p.alt,
      ...(p.focal ? { focal: { fx: p.focal.fx, fy: p.focal.fy, w: ow, h: oh } } : {}),
    };
    console.log(`${theme}/${p.slot}: ${p.id} ${W}×${H} → ${ow}×${oh}`);
  }
  const rows = entries.map((p) => `| ${p.slot}-${p.id}.webp | ${p.shows} | ${p.location} | ${p.photographer} | ${W_H(p)} | https://www.pexels.com/photo/${p.id}/ | Pexels License |`);
  fs.writeFileSync(path.join(outDir, 'CREDITS.md'), `# Travel by theme: ${theme} photo credits

Homepage section "Travel by theme", ${theme} theme. Every photo is from Pexels under the
[Pexels License](https://www.pexels.com/license/) (free for commercial use, no attribution required; credited here
anyway). Made by \`scripts/theme-photos.mjs\` from \`scripts/theme-photos.json\`: cropped to the frame's shape and
exported as WebP q88 (trip panels 2400 × 1600, a theme's only panel 3840 × 1520, arch cards 450 × 666). Locations are as
shown on each photo's Pexels page; each photo was checked by eye and is not used anywhere else on the site.

| File | Shows | Location (Pexels page) | Photographer | Original | Source | Licence |
| --- | --- | --- | --- | --- | --- | --- |
${rows.join('\n')}
`);
}
fs.writeFileSync(dataFile, JSON.stringify(data, null, 2) + '\n');

function W_H(p) { return p.original ?? ''; }
