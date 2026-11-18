// The owner's cover photos (public/cover images/*.png) as destination heroes. For each destination:
//   public/images/destinations/<slug>/cover.webp          the whole cover (WebP q85, original size)
//   public/images/destinations/<slug>/cover-mobile.webp   a 4:5 phone crop centred on the subject
//   data/destinations/covers.json                         size, alt, caption, position and blur placeholder
// `pos` is the desktop object-position (x%): the hero box is narrower than the cover, and a low x keeps the subject
// right of the heading. `subject` is where the main subject sits across the cover (0–1), for the phone crop.
// The original PNGs are not changed. Run:  node scripts/destination-covers.mjs
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const sharp = require(require.resolve('sharp', { paths: [path.dirname(require.resolve('next/package.json'))] }));
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(root, 'public', 'cover images');

const COVERS = {
  thailand: { file: 'thailand.png', caption: 'Thailand', alt: 'A golden reclining Buddha under a blue sky in Thailand', pos: 0, subject: 0.37 },
  vietnam: { file: 'veitnam.png', caption: 'Golden Bridge, Ba Na Hills', alt: 'The Golden Bridge held up by two giant stone hands in the Ba Na Hills near Da Nang, Vietnam', pos: 0.4, subject: 0.65 },
  dubai: { file: 'dubai.png', caption: 'Downtown Dubai', alt: 'The Burj Khalifa above Downtown Dubai with palm trees and the Dubai Fountain lake', pos: 0, subject: 0.48 },
  bali: { file: 'balii.png', caption: 'Ulun Danu Beratan, Bali', alt: 'The tiered shrines of Ulun Danu Beratan temple on Lake Beratan, Bali, behind red flowers', pos: 0.1, subject: 0.55 },
  maldives: { file: 'maldives.png', caption: 'Maldives', alt: 'A palm-fringed Maldives island with a white beach, a jetty and boats on a turquoise lagoon', pos: 0.3, subject: 0.6 },
  'sri-lanka': { file: 'shrilanka.png', caption: 'Sigiriya', alt: 'The Sigiriya rock fortress rising above green forest in Sri Lanka', pos: 0, subject: 0.5 },
  japan: { file: 'japan.png', caption: 'Mount Fuji and Chureito Pagoda', alt: 'The red five-storey Chureito Pagoda with Mount Fuji behind at sunset, Japan', pos: 0.5, subject: 0.77 },
  singapore: { file: 'singapore.png', caption: 'Merlion, Marina Bay', alt: 'The Merlion fountain in front of the Marina Bay skyline, Singapore', pos: 0.5, subject: 0.63 },
  malaysia: { file: 'malasiya.png', caption: 'Kuala Lumpur', alt: 'The Petronas Twin Towers above the Kuala Lumpur skyline at dusk, Malaysia', pos: 0, subject: 0.49 },
};

const blur = async (file) => `data:image/webp;base64,${(await sharp(file).resize(16).webp({ quality: 40 }).toBuffer()).toString('base64')}`;
const credit = { photographer: 'AsiaTripKart', profile: null, source: 'Owner-supplied cover image (public/cover images)', licence: 'Owned by AsiaTripKart' };

const out = {};
for (const [slug, c] of Object.entries(COVERS)) {
  const dir = path.join(root, 'public', 'images', 'destinations', slug);
  fs.mkdirSync(dir, { recursive: true });
  const src = path.join(SRC, c.file);
  const { width: W, height: H } = await sharp(src).metadata();
  const wide = path.join(dir, 'cover.webp');
  await sharp(src).webp({ quality: 85 }).toFile(wide);
  // Phone crop: as tall as the cover, 4:5, centred on the subject and kept inside the frame.
  const w = Math.round(H * 0.8);
  const left = Math.min(W - w, Math.max(0, Math.round(c.subject * W - w / 2)));
  const tall = path.join(dir, 'cover-mobile.webp');
  await sharp(src).extract({ left, top: 0, width: w, height: H }).webp({ quality: 85 }).toFile(tall);
  const tm = await sharp(tall).metadata();
  out[slug] = {
    cover: { src: `/images/destinations/${slug}/cover.webp`, width: W, height: H, alt: c.alt, caption: c.caption, focal: { fx: c.pos, fy: 0.5 }, blurDataURL: await blur(wide), credit },
    'cover-mobile': { src: `/images/destinations/${slug}/cover-mobile.webp`, width: tm.width, height: tm.height, alt: c.alt, caption: c.caption, blurDataURL: await blur(tall), credit },
  };
  console.log(`${slug}: cover ${W}×${H}, phone ${tm.width}×${tm.height}`);
}
fs.writeFileSync(path.join(root, 'data', 'destinations', 'covers.json'), JSON.stringify(out, null, 2) + '\n');
