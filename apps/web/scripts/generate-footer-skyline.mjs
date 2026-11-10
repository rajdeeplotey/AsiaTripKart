// Builds public/images/footer/asia-skyline.svg: the footer's sunset panorama of Asian landmarks.
// All silhouettes are drawn here from simple geometry (original artwork, no third-party files).
// Run: node scripts/generate-footer-skyline.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'images', 'footer', 'asia-skyline.svg');
const W = 1440, H = 200, G = 186; // width, height, ground line (water below)
const SIL = '#0B1E35';
const r = (n) => Math.round(n * 10) / 10;
const rect = (x, y, w, h) => `M${r(x)} ${r(y)}h${r(w)}v${r(h)}h${r(-w)}Z`;
const poly = (pts) => `M${pts.map(([x, y]) => `${r(x)} ${r(y)}`).join('L')}Z`;

// ── Torii gate (Japan) ───────────────────────────────────────────────
function torii(cx) {
  return [
    // kasagi: top beam, dipping in the middle with upswept ends
    `M${cx - 54} 97Q${cx} 106 ${cx + 54} 97L${cx + 48} 107Q${cx} 112 ${cx - 48} 107Z`,
    rect(cx - 44, 110, 88, 5), // shimaki
    rect(cx - 3, 115, 6, 9), // gakuzuka (centre strut)
    rect(cx - 42, 124, 84, 6), // nuki: crossbar running past the pillars
    poly([[cx - 30, G], [cx - 21, G], [cx - 22, 110], [cx - 28, 110]]), // pillars, slightly tapered
    poly([[cx + 21, G], [cx + 30, G], [cx + 28, 110], [cx + 22, 110]]),
    rect(cx - 32, G - 6, 13, 6), rect(cx + 19, G - 6, 13, 6), // kamebara bases
  ].join('');
}

// ── Five-storey pagoda ───────────────────────────────────────────────
function pagoda(cx) {
  const d = [rect(cx - 27, G - 8, 54, 8)]; // stone base
  let y = G - 8;
  const bodies = [15, 13, 11.5, 10, 8.5], eaves = [31, 27.5, 24.5, 21.5, 18.5];
  bodies.forEach((b, i) => {
    d.push(rect(cx - b, y - 10, b * 2, 10));
    y -= 10;
    const e = eaves[i], top = b + 2;
    // flared roof: tips curl up, ridge meets the next body
    d.push(`M${r(cx - e)} ${r(y - 4)}Q${r(cx - e * 0.7)} ${r(y)} ${r(cx - e * 0.4)} ${r(y + 0.5)}L${r(cx + e * 0.4)} ${r(y + 0.5)}Q${r(cx + e * 0.7)} ${r(y)} ${r(cx + e)} ${r(y - 4)}L${r(cx + top)} ${r(y - 8)}L${r(cx - top)} ${r(y - 8)}Z`);
    y -= 8;
  });
  d.push(rect(cx - 1.4, y - 26, 2.8, 26)); // sorin spire
  for (let k = 0; k < 5; k++) d.push(rect(cx - 3.2, y - 6 - k * 4, 6.4, 1.6)); // spire rings
  d.push(poly([[cx - 1.6, y - 26], [cx + 1.6, y - 26], [cx, y - 33]]));
  return d.join('');
}

// ── Petronas Towers (Malaysia) ───────────────────────────────────────
function petronasTower(cx) {
  // setbacks from the ground up: [half width, top y]
  const steps = [[12, 92], [10.5, 74], [9, 62], [7.5, 54], [6, 48], [4.5, 44]];
  const left = [], right = [];
  let y = G;
  for (const [hw, top] of steps) { left.push([cx - hw, y], [cx - hw, top]); right.unshift([cx + hw, top], [cx + hw, y]); y = top; }
  const crown = [[cx - 2.2, 44], [cx - 0.7, 12], [cx + 0.7, 12], [cx + 2.2, 44]];
  return poly([...left, ...crown, ...right]);
}
function petronas(cx) {
  const a = cx - 24, b = cx + 24;
  return [
    petronasTower(a), petronasTower(b),
    rect(a + 12, 118, b - a - 24, 4), // skybridge
    poly([[a + 12, 134], [a + 14, 134], [cx, 122], [b - 14, 134], [b - 12, 134], [cx, 119.5]]), // bridge supports
  ].join('');
}

// ── Taj Mahal (India) ────────────────────────────────────────────────
function minaret(x) {
  return [
    poly([[x - 4, 176], [x + 4, 176], [x + 3.2, 104], [x - 3.2, 104]]),
    rect(x - 6, 150, 12, 2.5), rect(x - 5.6, 127, 11.2, 2.5), rect(x - 5.2, 104, 10.4, 2.5), // balconies
    rect(x - 4, 97, 1.4, 7), rect(x + 2.6, 97, 1.4, 7), // chhatri posts
    `M${x - 5.4} 98Q${x} 84 ${x + 5.4} 98Z`, rect(x - 0.5, 85, 1, 4),
  ].join('');
}
function chhatri(x, base) {
  return [rect(x - 6, base - 10, 12, 10), `M${x - 7.5} ${base - 9.5}Q${x - 7} ${base - 24} ${x} ${base - 26}Q${x + 7} ${base - 24} ${x + 7.5} ${base - 9.5}Z`, rect(x - 0.5, base - 31, 1, 6)].join('');
}
function taj(cx) {
  return [
    rect(cx - 96, 176, 192, 10), // plinth
    minaret(cx - 82), minaret(cx + 82),
    poly([[cx - 50, 176], [cx - 50, 140], [cx - 43, 133], [cx + 43, 133], [cx + 50, 140], [cx + 50, 176]]), // main hall, chamfered
    rect(cx - 22, 122, 44, 11), // pishtaq (raised central portal)
    chhatri(cx - 34, 133), chhatri(cx + 34, 133),
    rect(cx - 17, 108, 34, 15), // drum
    // onion dome: swells wider than the drum, then draws to a point
    `M${cx - 17} 109C${cx - 32} 98 ${cx - 24} 76 ${cx} 66C${cx + 24} 76 ${cx + 32} 98 ${cx + 17} 109Z`,
    rect(cx - 0.8, 50, 1.6, 17), rect(cx - 2.5, 60, 5, 2), rect(cx - 2, 55, 4, 1.6), // finial
  ].join('');
}

// ── Burj Khalifa (UAE) ───────────────────────────────────────────────
function burj(cx) {
  // stepped setbacks that alternate sides as the tower spirals up: [left offset, right offset, top y]
  const steps = [[-22, 22, 166], [-20, 21, 150], [-17, 19, 132], [-15, 16, 114], [-12.5, 14, 98], [-10.5, 11, 84], [-8, 9.5, 70], [-6.5, 7, 58], [-4.5, 5.5, 47], [-3.5, 3.5, 38]];
  const left = [], right = [];
  let y = G;
  for (const [l, rr, top] of steps) { left.push([cx + l, y], [cx + l, top]); right.unshift([cx + rr, top], [cx + rr, y]); y = top; }
  const spire = [[cx - 2, 38], [cx - 0.5, 6], [cx + 0.5, 6], [cx + 2, 38]];
  return poly([...left, ...spire, ...right]);
}

// ── Marina Bay Sands (Singapore) ─────────────────────────────────────
function mbs(x0) {
  const d = [];
  for (let i = 0; i < 3; i++) {
    const x = x0 + 8 + i * 38;
    // each tower's two legs lean together: wide splayed base, straight slab above
    d.push(`M${x} ${G}Q${x + 3} 150 ${x + 6} 122L${x + 22} 122Q${x + 22} 160 ${x + 28} ${G}Z`);
  }
  // SkyPark: one deck across all three towers with the cantilever reaching right
  d.push(poly([[x0 + 2, 122], [x0 + 2, 116], [x0 + 150, 114], [x0 + 162, 114.5], [x0 + 162, 117.5], [x0 + 128, 120], [x0 + 112, 122]]));
  return d.join('');
}

// ── Angkor Wat (Cambodia) ────────────────────────────────────────────
function prang(x, base, w, h) {
  return `M${r(x - w)} ${base}L${r(x - w)} ${r(base - h * 0.32)}C${r(x - w)} ${r(base - h * 0.74)} ${r(x - w * 0.4)} ${r(base - h * 0.93)} ${x} ${base - h}C${r(x + w * 0.4)} ${r(base - h * 0.93)} ${r(x + w)} ${r(base - h * 0.74)} ${r(x + w)} ${r(base - h * 0.32)}L${r(x + w)} ${base}Z`;
}
function angkor(cx) {
  return [
    rect(cx - 72, 176, 144, 10), rect(cx - 60, 166, 120, 10), rect(cx - 50, 156, 100, 10), // terraces and galleries
    prang(cx - 44, 156, 8, 34), prang(cx + 44, 156, 8, 34),
    prang(cx - 22, 156, 9.5, 46), prang(cx + 22, 156, 9.5, 46),
    prang(cx, 156, 12, 62),
    rect(cx - 0.6, 89, 1.2, 6),
  ].join('');
}

// ── Palms, boat, birds ───────────────────────────────────────────────
const palms = `<g fill="#020F1B"><path d="M38 200Q40 160 54 122" stroke="#020F1B" stroke-width="6" fill="none"/><path d="M54 122Q26 106 4 120Q30 112 54 126ZM54 122Q60 96 88 92Q66 104 56 126ZM54 122Q86 112 104 128Q78 118 56 126ZM54 122Q40 100 46 80Q50 104 58 124ZM54 122Q30 128 16 146Q34 128 56 126Z"/><path d="M1406 200Q1402 158 1390 126" stroke="#020F1B" stroke-width="6" fill="none"/><path d="M1390 126Q1418 110 1440 124Q1414 116 1390 130ZM1390 126Q1384 100 1356 96Q1378 108 1388 130ZM1390 126Q1358 116 1340 132Q1366 122 1388 130ZM1390 126Q1404 104 1398 84Q1394 108 1386 128ZM1390 126Q1414 132 1428 150Q1410 132 1388 130Z"/></g>`;
// longtail boat: low hull with a raised bow, a small canopy and the long-tail propeller shaft
const boat = `<g fill="${SIL}" transform="translate(0 -6)"><path d="M466 188L536 188Q545 186 548 177L551 177Q550 190 537 194L478 195Q469 193 466 188Z"/><path d="M488 179h34v2.5h-34Z"/><path d="M490 181h2v7h-2ZM518 181h2v7h-2Z"/></g><path d="M467 182L450 189" stroke="${SIL}" stroke-width="2" stroke-linecap="round"/>`;
const birds = `<g fill="none" stroke="${SIL}" stroke-width="1.6" stroke-linecap="round" opacity=".8"><path d="M930 70q5-5 10 0q5-5 10 0"/><path d="M958 58q4-4 8 0q4-4 8 0"/><path d="M944 86q3.5-3.5 7 0q3.5-3.5 7 0"/></g>`;

// one <path> per shape: overlapping sub-paths in a single path could cancel out under the nonzero fill rule
const landmarks = [torii(130), pagoda(255), petronas(422), taj(650), burj(862), mbs(1052), angkor(1270)].join('');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice">
<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#031B2E"/><stop offset=".45" stop-color="#1E2F52"/><stop offset=".78" stop-color="#C9622E"/><stop offset="1" stop-color="#FCB213"/></linearGradient><linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0A2742"/><stop offset="1" stop-color="#020F1B"/></linearGradient><radialGradient id="g"><stop offset=".55" stop-color="#FFD25E" stop-opacity=".55"/><stop offset="1" stop-color="#FFD25E" stop-opacity="0"/></radialGradient></defs>
<rect width="${W}" height="${H}" fill="url(#s)"/>
<circle cx="1000" cy="168" r="78" fill="url(#g)"/><circle cx="1000" cy="168" r="44" fill="#FFD25E" opacity=".95"/>
<path d="M0 186V158Q50 132 96 156Q130 120 168 150Q210 140 250 158Q320 134 380 160Q470 150 520 162Q600 140 690 160Q780 146 860 162Q930 150 1000 160Q1090 136 1160 158Q1230 140 1300 156Q1350 120 1390 150Q1420 140 1440 150V186Z" fill="#3A3150" opacity=".75"/>
${birds}
<g fill="${SIL}">${landmarks.split(/(?<=Z)/).map((d) => `<path d="${d}"/>`).join('')}</g>
<rect y="${G}" width="${W}" height="${H - G}" fill="url(#w)"/>
<g stroke="#FFD25E" stroke-width="2" stroke-linecap="round"><path d="M968 190H1032" opacity=".7"/><path d="M980 194H1020" opacity=".55"/><path d="M991 198H1009" opacity=".4"/></g>
${boat}
${palms}
</svg>
`;

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, svg);
console.log(`wrote ${OUT} (${svg.length} bytes)`);
