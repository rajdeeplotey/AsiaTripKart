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
  // The owner's Thailand cover, Wat Arun at sunset (thailandcover1.jpg, 2048 × 1365; the earlier thailandcover.png and
  // thailand.png stay in the folder, unused), in the Dubai cover layout (ListingHero, fit 'poster', full); the temple is
  // the headline (no word drawn over it). Desktop and tablet: the whole hero fits the first screen, the cover never
  // taller than the window less the header and 44px (cut) nor than the photo at full width; the photo stays at the
  // cover's full width, its central spire's tip (row 184 of 1365, 13.48%) 40px below the cover's top (tip): only spare
  // sky goes at the top, the rest (river, boats) comes off the bottom. The column's bottom edge is 52px above the
  // cover's bottom (the facts strip's 32px overlap plus 20px), on a warm soft shade (rgba(40,15,10), .62) over the
  // cover's lowest 34%. White buttons; on phones the whole photo, then a block in the page theme's primary →
  // primaryDark. bg: the photo's sky.
  thailand: {
    file: 'thailandcover1.jpg', caption: 'Wat Arun, Bangkok', alt: 'Wat Arun’s central prang and corner towers lit up at sunset across the Chao Phraya River in Bangkok, Thailand', pos: 0.5, subject: 0.5, fit: 'poster', full: true,
    poster: { bg: '#D98B6A', cut: 44, tip: { y: 0.1348, gap: 40 }, colBottom: 52, shade: 'rgb(40 15 10 / .62)', shadeFrom: 'rgb(40 15 10 / 0)', shadeHeight: 0.34, block: 'linear-gradient(180deg, color-mix(in srgb, var(--dest-theme-primary) 85%, var(--dest-theme-primary-dark)), var(--dest-theme-primary-dark))', lightButtons: true, tagShade: 0.8, tagPad: 16, tagRgb: '40 15 10' },
  },
  vietnam: { file: 'veitnam.png', caption: 'Golden Bridge, Ba Na Hills', alt: 'The Golden Bridge held up by two giant stone hands in the Ba Na Hills near Da Nang, Vietnam', pos: 0.3, subject: 0.65 },
  // The owner's poster (1855 × 848, about 2.19 : 1): its own word DUBAI is the headline, shown whole and edge to edge
  // (ListingHero, fit 'poster', full); the hero column sits over the water along its bottom.
  dubai: { file: 'dubaifinal1.png', caption: 'Dubai', alt: 'A poster of Dubai: the word DUBAI in large blue letters across the sky, the Burj Khalifa rising through it above the Downtown skyline, a palm on the left, the Burj Al Arab on the right and a yacht on turquoise water', pos: 0.5, subject: 0.5, fit: 'poster', full: true },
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
    ...(c.full ? { full: true, ...(c.poster ? { poster: c.poster } : {}) } : {}),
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
