// The owner's cover photos (public/cover images/*.png) as destination heroes. The page uses each ORIGINAL file at its
// full resolution (next/image encodes it once, at quality 90); nothing is copied, enlarged or re-compressed here.
// This script only writes data/destinations/covers.json: size, alt, caption, the desktop position and the phone
// position of each cover.
//   pos      desktop object-position x (0–1): the hero box is a little wider-than-tall than some covers, and a low x
//            keeps the subject right of the heading.
//   subject  where the main subject sits across the cover (0–1); used as the phone object-position x.
// Run:  node scripts/destination-covers.mjs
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
  vietnam: { file: 'veitnam.png', caption: 'Golden Bridge, Ba Na Hills', alt: 'The Golden Bridge held up by two giant stone hands in the Ba Na Hills near Da Nang, Vietnam', pos: 0.3, subject: 0.65 },
  // The owner's poster (public/dubaicover.png, 1490 × 1056): its own word DUBAI is the headline, shown whole and edge to
  // edge (ListingHero, fit 'poster', full), the hero block's top at 59% of its height, just under the word.
  dubai: { file: '../dubaicover.png', src: '/dubaicover.png', caption: 'Dubai', alt: 'A sunset poster of Downtown Dubai: the Burj Khalifa rising through the word DUBAI in large white letters, with the city’s towers below', pos: 0.5, subject: 0.5, fit: 'poster', full: true, boxTop: 0.59, wordBottom: 0.519, source: 'Owner-supplied cover image (public/dubaicover.png)' },
  bali: { file: 'balii.png', caption: 'Ulun Danu Beratan, Bali', alt: 'The tiered shrines of Ulun Danu Beratan temple on Lake Beratan, Bali, behind red flowers', pos: 0.1, subject: 0.55 },
  maldives: { file: 'maldives.png', caption: 'Maldives', alt: 'A palm-fringed Maldives island with a white beach, a jetty and boats on a turquoise lagoon', pos: 0.3, subject: 0.6 },
  'sri-lanka': { file: 'shrilanka.png', caption: 'Sigiriya', alt: 'The Sigiriya rock fortress rising above green forest in Sri Lanka', pos: 0, subject: 0.5 },
  singapore: { file: 'singapore.png', caption: 'Merlion, Marina Bay', alt: 'The Merlion fountain in front of the Marina Bay skyline, Singapore', pos: 0.5, subject: 0.63 },
  // A poster with template text in its top band: shown from just above the big "JAPAN" letters (row 195 of 941; the
  // paragraph above ends at row 186 and the letters start at 214) down to the bottom edge (ListingHero, fit 'poster').
  // bg: the poster's top visible row (rows 196–199, sampled at 11 points), so the strip above it continues the sky.
  japan: { file: 'japan1.0.png', caption: 'Mount Fuji', alt: 'Snow-capped Mount Fuji rising above a band of clouds under a blue sky, with cherry blossom in the foreground and the word JAPAN in large letters behind it', pos: 0.5, subject: 0.5, fit: 'poster', top: 195 / 941, bg: 'linear-gradient(90deg, #94c6fc 0%, #9acbfd 10%, #a7d3fd 20%, #acd7fd 30%, #aed7fd 40%, #add7fd 50%, #a7d4fe 60%, #add6fd 70%, #aad3fd 80%, #8fc5fd 90%, #88c1fd 100%)' },
  malaysia: { file: 'malasiya.png', caption: 'Kuala Lumpur', alt: 'The Petronas Twin Towers above the Kuala Lumpur skyline at dusk, Malaysia', pos: 0, subject: 0.49 },
};

const credit = { photographer: 'AsiaTripKart', profile: null, source: 'Owner-supplied cover image (public/cover images)', licence: 'Owned by AsiaTripKart' };

const out = {};
const meta = async (c) => {
  const { width, height } = await sharp(path.join(SRC, c.file)).metadata();
  console.log(`  ${c.file} ${width}×${height}${width < 2560 ? '  (narrower than 2560px)' : ''}`);
  return {
    src: c.src ?? `/cover%20images/${encodeURIComponent(c.file)}`,
    width,
    height,
    alt: c.alt,
    caption: c.caption,
    focal: { fx: c.pos, fy: 0.5 },
    focalSm: { fx: c.subject, fy: 0.5 },
    ...(c.fit ? { fit: c.fit } : {}),
    ...(c.top ? { top: c.top } : {}),
    ...(c.full ? { full: true, boxTop: c.boxTop, ...(c.wordBottom ? { wordBottom: c.wordBottom } : {}) } : {}),
    ...(c.bg ? { bg: c.bg } : {}),
    credit: c.source ? { ...credit, source: c.source } : credit,
  };
};
for (const [slug, c] of Object.entries(COVERS)) {
  console.log(`${slug}:`);
  out[slug] = c.file ? { cover: await meta(c) } : {};
  // Extra hero slides: cover-2, cover-3, ...
  for (const [i, m] of (c.more ?? []).entries()) out[slug][`cover-${i + 2}`] = await meta(m);
}
fs.writeFileSync(path.join(root, 'data', 'destinations', 'covers.json'), JSON.stringify(out, null, 2) + '\n');
