// Thailand outline for the "Where you'll go" map and the package route maps, made the same way as the Asia watermark
// (scripts/generate-asia-map.mjs): Natural Earth 1:50m countries from world-atlas, Mercator, d3-geo.
// Writes data/thailand/map.json: { width, height, path, cities: { Bangkok: { x, y }, ... } } in viewBox units.
// Run:  node scripts/generate-thailand-map.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { feature } from 'topojson-client';
import { geoMercator, geoPath } from 'd3-geo';

const require = createRequire(import.meta.url);
const topo = require('world-atlas/countries-50m.json');
const thailand = feature(topo, topo.objects.countries).features.find((f) => Number(f.id) === 764);
if (!thailand) throw new Error('Thailand (764) not found in world-atlas');

const W = 320, H = 560, PAD = 14;
const proj = geoMercator().fitExtent([[PAD, PAD], [W - PAD, H - PAD]], thailand);
const path = geoPath(proj).digits(1);

// [lng, lat] of the places packages stay in (city centres).
const CITIES = {
  Bangkok: [100.5018, 13.7563],
  Pattaya: [100.8825, 12.9236],
  Phuket: [98.3381, 7.8804],
  Krabi: [98.9063, 8.0863],
  'Phi Phi': [98.7784, 7.7407],
  'Chiang Mai': [98.9853, 18.7883],
  'Koh Samui': [100.0136, 9.512],
};
const cities = Object.fromEntries(Object.entries(CITIES).map(([name, c]) => {
  const [x, y] = proj(c);
  return [name, { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 }];
}));

mkdirSync('data/thailand', { recursive: true });
writeFileSync('data/thailand/map.json', JSON.stringify({ width: W, height: H, path: path(thailand), cities }, null, 2) + '\n');
console.log('Wrote data/thailand/map.json', cities);
