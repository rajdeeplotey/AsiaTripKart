// Destination outlines for the "Where you'll go" map and the trip route maps, made the same way as Thailand's
// (scripts/generate-thailand-map.mjs): Natural Earth 1:50m countries from world-atlas, Mercator, d3-geo.
// Reads scripts/destination-maps.json:
//   { "<slug>": { "id": <ISO 3166 numeric>, "cities": { "<name>": [lng, lat] }, "within"?: [lng, lat, lng, lat] } }
// `within` keeps only the outline's polygons that touch that lng/lat box (Bali out of Indonesia, for example).
// Writes data/destinations/<slug>/map.json: { width, height, path, cities: { <name>: { x, y } } } in viewBox units.
// Run:  node scripts/generate-destination-maps.mjs [slug …]   (no slug: all of them)
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { feature } from 'topojson-client';
import { geoBounds, geoMercator, geoPath } from 'd3-geo';

const require = createRequire(import.meta.url);
const topo = require('world-atlas/countries-50m.json');
const countries = feature(topo, topo.objects.countries).features;
const SPEC = JSON.parse(readFileSync('scripts/destination-maps.json', 'utf8'));
const only = process.argv.slice(2);

const PAD = 14;
for (const [slug, spec] of Object.entries(SPEC)) {
  if (only.length && !only.includes(slug)) continue;
  const country = countries.find((f) => Number(f.id) === spec.id);
  if (!country) throw new Error(`${slug}: country ${spec.id} not in world-atlas`);
  let shape = country;
  if (spec.within) {
    const [x0, y0, x1, y1] = spec.within;
    const polys = (country.geometry.type === 'Polygon' ? [country.geometry.coordinates] : country.geometry.coordinates).filter((poly) => {
      const [[a, b], [c, d]] = geoBounds({ type: 'Polygon', coordinates: poly });
      return a <= x1 && c >= x0 && b <= y1 && d >= y0;
    });
    shape = { type: 'Feature', geometry: { type: 'MultiPolygon', coordinates: polys } };
  }
  // Width 320 like Thailand's; the height follows the shape (tall countries get tall maps, wide ones short).
  const W = 320;
  const probe = geoMercator().fitWidth(W - PAD * 2, shape);
  const [[, py0], [, py1]] = geoPath(probe).bounds(shape);
  const H = Math.min(600, Math.max(200, Math.round(py1 - py0 + PAD * 2)));
  const proj = geoMercator().fitExtent([[PAD, PAD], [W - PAD, H - PAD]], shape);
  const path = geoPath(proj).digits(1);
  const cities = Object.fromEntries(Object.entries(spec.cities).map(([name, c]) => {
    const [x, y] = proj(c);
    return [name, { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 }];
  }));
  mkdirSync(`data/destinations/${slug}`, { recursive: true });
  writeFileSync(`data/destinations/${slug}/map.json`, JSON.stringify({ width: W, height: H, path: path(shape), cities }, null, 2) + '\n');
  console.log(`${slug}: ${W}×${H}`, cities);
}
