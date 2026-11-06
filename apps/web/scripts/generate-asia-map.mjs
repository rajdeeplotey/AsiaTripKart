// Builds public/maps/asia-dotted.svg: a dotted map of Asia with orange pins at our destinations.
// Run with `npm run gen:map` and commit the SVG; nothing runs at page load.
// Used as a background decoration by components/home/TrendingDestinations.tsx.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import DottedMap from 'dotted-map';

// Site tokens (packages/tokens/src/tokens.css). Hex values because an SVG loaded via <img> can't read CSS variables.
const GOLD = '#E8B84A'; // --brand-gold
const ORANGE = '#F26B3A'; // --brand-accent

const PINS = [
  { name: 'Dubai', lat: 25.2, lng: 55.27 },
  { name: 'Maldives', lat: 4.18, lng: 73.51 },
  { name: 'Sri Lanka', lat: 7.29, lng: 80.63 },
  { name: 'Bangkok', lat: 13.76, lng: 100.5 },
  { name: 'Hanoi', lat: 21.03, lng: 105.85 },
  { name: 'Singapore', lat: 1.35, lng: 103.82 },
  { name: 'Bali', lat: -8.41, lng: 115.19 },
  { name: 'Tokyo', lat: 35.68, lng: 139.69 },
];

const map = new DottedMap({
  height: 64,
  grid: 'diagonal',
  region: { lat: { min: -12, max: 56 }, lng: { min: 25, max: 150 } },
});

// dotted-map's own getSVG writes one <circle> per dot (~290 KB here). Draw the same dots as one round-capped
// path instead (a zero-length segment per dot), and add the pins ourselves so each gets a soft pulse ring.
const DOT_R = 0.24;
const { width, height } = map.getSVG({}).match(/viewBox="0 0 (?<width>[\d.]+) (?<height>[\d.]+)"/).groups;
const dots = map.getPoints();

for (const p of PINS) map.addPin({ lat: p.lat, lng: p.lng, svgOptions: { color: ORANGE, radius: 0.42 }, data: p.name });
const pins = map.getPoints().filter((pt) => pt.data);

const fmt = (n) => Number(n.toFixed(3));
const dotPath = dots.map((pt) => `M${fmt(pt.x)} ${fmt(pt.y)}h0`).join('');
const pinMarkup = pins
  .map(
    (pt) =>
      `<g aria-label="${pt.data}"><circle class="ring" cx="${fmt(pt.x)}" cy="${fmt(pt.y)}" r="0.42" fill="none" stroke="${ORANGE}" stroke-width="0.12"/>` +
      `<circle cx="${fmt(pt.x)}" cy="${fmt(pt.y)}" r="0.42" fill="${ORANGE}"/></g>`,
  )
  .join('');

// Slow, subtle pulse on the pins; off when the visitor prefers reduced motion.
const style =
  '<style>.ring{transform-box:fill-box;transform-origin:center;animation:pulse 3.2s ease-out infinite;opacity:0}' +
  '@keyframes pulse{0%{transform:scale(1);opacity:.55}70%,100%{transform:scale(3.2);opacity:0}}' +
  '@media (prefers-reduced-motion:reduce){.ring{animation:none}}</style>';

const svg =
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">${style}` +
  `<path d="${dotPath}" fill="none" stroke="${GOLD}" stroke-width="${DOT_R * 2}" stroke-linecap="round"/>` +
  `${pinMarkup}</svg>`;

const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'maps', 'asia-dotted.svg');
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, svg);
console.log(`Wrote ${out} (${(svg.length / 1024).toFixed(1)} KB, ${pins.length} pins)`);
