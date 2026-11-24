// Destination page photos (every destination except Thailand, whose photos come from scripts/thailand-images.mjs).
// Reads scripts/destination-photos/<slug>.json — one entry per photo, all from Pexels or Unsplash, each opened and
// checked by eye (place, no watermark/logo, no deity statues as decoration, not used elsewhere on the site) — and writes:
//   public/images/destinations/<slug>/<key>.webp         mosaic / card photos: 1200 px on the long side (or the entry's
//                                                        `width`, e.g. 2000 for a trip page hero), WebP q80
//   public/images/destinations/<slug>/hero.webp          desktop hero: 3840 × 1372, cropped around the subject
//   public/images/destinations/<slug>/hero-mobile.webp   phone hero: 1200 × 1500, cropped around the subject
//   data/destinations/<slug>/images.json                 size, alt, caption, focal point, credit, blur placeholder
//   public/images/destinations/<slug>/CREDITS.md         file, what it shows, photographer, source URL, licence
// Run:  node scripts/destination-images.mjs <slug> [--from <folder with the downloaded originals>]
// Without --from, missing originals are downloaded from each entry's `download` URL. Existing .webp files are rebuilt.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
// sharp ships with Next.js (it powers next/image), so it is resolved from there rather than added as a dependency.
const sharp = require(require.resolve('sharp', { paths: [path.dirname(require.resolve('next/package.json'))] }));

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const slug = process.argv[2];
if (!slug) throw new Error('usage: node scripts/destination-images.mjs <slug> [--from <folder>]');
const fromIdx = process.argv.indexOf('--from');
const fromDir = fromIdx > 0 ? process.argv[fromIdx + 1] : null;

/** @type {{ key: string; file?: string; download?: string; source: string; licence: string; photographer: string; profile: string | null;
 *  caption: string; alt: string; focal: { fx: number; fy: number }; crop?: { left: number; top: number; width: number; height: number }; role: 'hero' | 'cover' | 'photo' }[]} */
const spec = JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'destination-photos', `${slug}.json`), 'utf8'));
const outDir = path.join(root, 'public', 'images', 'destinations', slug);
const dataFile = path.join(root, 'data', 'destinations', slug, 'images.json');
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(path.dirname(dataFile), { recursive: true });

async function original(p) {
  const local = fromDir && path.join(fromDir, p.file ?? `${p.key}.jpg`);
  if (local && fs.existsSync(local)) return fs.readFileSync(local);
  if (!p.download) throw new Error(`${slug}/${p.key}: no local original and no download URL`);
  const res = await fetch(p.download);
  if (!res.ok) throw new Error(`${slug}/${p.key}: HTTP ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

/** The largest w×h-ratio window that fits the image, centred on the focal point and clamped to the edges. */
function window(W, H, ratio, f) {
  let w = W, h = Math.round(W / ratio);
  if (h > H) { h = H; w = Math.round(H * ratio); }
  const left = Math.min(W - w, Math.max(0, Math.round(f.fx * W - w / 2)));
  const top = Math.min(H - h, Math.max(0, Math.round(f.fy * H - h / 2)));
  return { left, top, width: w, height: h };
}

async function entry(file, alt, caption, p, focal) {
  const meta = await sharp(file).metadata();
  const blur = await sharp(file).resize(16).webp({ quality: 40 }).toBuffer();
  return {
    src: `/images/destinations/${slug}/${path.basename(file)}`,
    width: meta.width,
    height: meta.height,
    alt,
    caption,
    ...(focal ? { focal } : {}),
    blurDataURL: `data:image/webp;base64,${blur.toString('base64')}`,
    credit: { photographer: p.photographer, profile: p.profile, source: p.source, licence: p.licence },
  };
}

const manifest = {};
for (const p of spec) {
  const raw = sharp(await original(p)).rotate();
  // `crop` is in the original's pixels: a local file that is already that size (pre-cropped) is used as it is.
  const dims = await sharp(await raw.toBuffer()).metadata();
  const precropped = p.crop && dims.width === p.crop.width && dims.height === p.crop.height;
  const base = p.crop && !precropped ? sharp(await raw.extract(p.crop).toBuffer()) : raw;
  const buf = await base.toBuffer();
  const { width: W, height: H } = await sharp(buf).metadata();
  if (p.role === 'hero') {
    const wide = path.join(outDir, 'hero.webp');
    const tall = path.join(outDir, 'hero-mobile.webp');
    const ww = window(W, H, 3840 / 1372, p.focal);
    if (ww.width < 3840) console.warn(`${slug}/hero: only ${ww.width}px wide before scaling to 3840`);
    await sharp(buf).extract(ww).resize(3840, 1372).webp({ quality: 80 }).toFile(wide);
    await sharp(buf).extract(window(W, H, 1200 / 1500, p.focal)).resize(1200, 1500).webp({ quality: 80 }).toFile(tall);
    // In the crop, the subject sits where it was in the original (relative to the window).
    const fw = { fx: (p.focal.fx * W - ww.left) / ww.width, fy: (p.focal.fy * H - ww.top) / ww.height };
    manifest.hero = await entry(wide, p.alt, p.caption, p, fw);
    manifest['hero-mobile'] = await entry(tall, p.alt, p.caption, p);
  } else if (p.role === 'cover') {
    // A wide hero cut from a photo of another shape (e.g. 4:3): 3840 × 1420 (the hero's ~2.7:1) and a 1200 × 1500 phone
    // crop, WebP q88, each window around the focal point.
    const wide = path.join(outDir, `${p.key}.webp`);
    const tall = path.join(outDir, `${p.key}-mobile.webp`);
    const ww = window(W, H, 3840 / 1420, p.focal);
    if (ww.width < 3840) console.warn(`${slug}/${p.key}: only ${ww.width}px wide before scaling to 3840`);
    await sharp(buf).extract(ww).resize(3840, 1420).webp({ quality: 88 }).toFile(wide);
    await sharp(buf).extract(window(W, H, 1200 / 1500, p.focal)).resize(1200, 1500).webp({ quality: 88 }).toFile(tall);
    const fw = { fx: (p.focal.fx * W - ww.left) / ww.width, fy: (p.focal.fy * H - ww.top) / ww.height };
    manifest[p.key] = await entry(wide, p.alt, p.caption, p, fw);
    manifest[`${p.key}-mobile`] = await entry(tall, p.alt, p.caption, p);
  } else if (p.out) {
    // A photo for one fixed frame (e.g. an arch card): the frame's shape cut around the focal point, at exactly
    // out.width × out.height (2× the frame's largest size), WebP at out.quality (default 88). Never enlarged.
    const out = path.join(outDir, `${p.key}.webp`);
    const ww = window(W, H, p.out.width / p.out.height, p.focal);
    if (ww.width < p.out.width) throw new Error(`${slug}/${p.key}: only ${ww.width}px wide for a ${p.out.width}px export`);
    await sharp(buf).extract(ww).resize(p.out.width, p.out.height).webp({ quality: p.out.quality ?? 88 }).toFile(out);
    const fw = { fx: (p.focal.fx * W - ww.left) / ww.width, fy: (p.focal.fy * H - ww.top) / ww.height };
    manifest[p.key] = await entry(out, p.alt, p.caption, p, fw);
  } else {
    const out = path.join(outDir, `${p.key}.webp`);
    const long = p.width ?? 1200;
    await sharp(buf).resize({ width: long, height: long, fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toFile(out);
    manifest[p.key] = await entry(out, p.alt, p.caption, p, p.focal);
  }
  console.log(`${slug}: ${p.key}`);
}
fs.writeFileSync(dataFile, JSON.stringify(manifest, null, 2) + '\n');

// Pexels and Unsplash need no attribution; a Creative Commons (CC BY) photo from Wikimedia Commons does, and is
// credited here with its author, licence and source.
const commons = spec.some((p) => /^CC BY/.test(p.licence));
const sources = commons
  ? 'Every photo is from Pexels, Unsplash or Wikimedia Commons, free for commercial use under the licence shown (Pexels\nand Unsplash need no attribution; a CC BY photo is credited here with its author, licence and source, as its licence\nrequires).'
  : 'Every photo is from Pexels or Unsplash, free for commercial use under the licence shown (no attribution required;\ncredited here anyway).';
const rows = spec.map((p) => {
  const files = p.role === 'hero' ? 'hero.webp, hero-mobile.webp' : p.role === 'cover' ? `${p.key}.webp, ${p.key}-mobile.webp` : `${p.key}.webp`;
  return `| ${files} | ${p.caption}: ${p.alt} | ${p.photographer}${p.profile ? ` (${p.profile})` : ''} | ${p.source} | ${p.licence} |`;
});
fs.writeFileSync(path.join(outDir, 'CREDITS.md'), `# ${slug} destination page photo credits

${sources} Each was opened and checked by eye before use: it shows the place in its caption, carries no
watermark, logo or text, shows no deity figure as decoration, and is not used anywhere else on the site. Files are made
by \`scripts/destination-images.mjs ${slug}\` from \`scripts/destination-photos/${slug}.json\` (WebP q80; hero 3840 × 1372
plus a 1200 × 1500 phone crop; a wide cover 3840 × 1420 plus a 1200 × 1500 phone crop at q88; other photos 1200 px
on the long side; a photo made for one fixed frame is cut to that frame's shape at twice its largest size, WebP q88).

| File | Shows | Photographer | Source | Licence |
| --- | --- | --- | --- | --- |
${rows.join('\n')}
`);
console.log(`${slug}: ${spec.length} photos → data/destinations/${slug}/images.json`);
