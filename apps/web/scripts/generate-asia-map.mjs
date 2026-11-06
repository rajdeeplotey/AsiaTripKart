import { writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { feature } from 'topojson-client';
import { geoMercator, geoPath } from 'd3-geo';

const require = createRequire(import.meta.url);
const topo = require('world-atlas/countries-50m.json');

// ISO 3166 numeric codes: Middle East, Central, South, South-East and East Asia (Russia excluded)
const ASIA = new Set([4,51,31,48,50,64,96,116,156,196,268,356,360,364,368,376,392,400,398,414,417,418,422,458,462,496,104,524,408,512,586,275,608,634,682,702,410,144,760,158,762,764,626,792,795,784,860,704,887]);

const all = feature(topo, topo.objects.countries);
const fc = { type: 'FeatureCollection', features: all.features.filter(f => ASIA.has(Number(f.id))) };

const W = 1200, H = 860, GOLD = '#C9A15A', ORANGE = '#E8743B';
const proj = geoMercator().fitExtent([[10, 10], [W - 10, H - 10]], fc);
const path = geoPath(proj).digits(1);

const countries = fc.features.map(f => `<path d="${path(f)}"/>`).join('');

// Destinations we sell: [label, lng, lat]
const DEST = [['Dubai',55.27,25.2],['Maldives',73.5,4.2],['Sri Lanka',80.7,7.9],['India',78.9,22.5],['Thailand',100.9,15.5],['Vietnam',106.5,16.5],['Singapore',103.8,1.35],['Bali',115.2,-8.4],['Japan',138.5,36.5]];
const dots = DEST.map(([n, lng, lat]) => { const [x, y] = proj([lng, lat]); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="${ORANGE}" fill-opacity=".55"/><text x="${(x + 9).toFixed(1)}" y="${(y + 4).toFixed(1)}">${n}</text>`; }).join('');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" fill="none">
<g fill="${GOLD}" fill-opacity=".18" stroke="${GOLD}" stroke-opacity=".55" stroke-width=".8" stroke-linejoin="round">${countries}</g>
<g font-family="Poppins, sans-serif" font-size="15" font-weight="500" fill="${GOLD}" fill-opacity=".85">${dots}</g>
</svg>`;

mkdirSync('public/maps', { recursive: true });
writeFileSync('public/maps/asia-watermark.svg', svg);
console.log('Wrote public/maps/asia-watermark.svg', (svg.length / 1024).toFixed(0) + ' KB');
