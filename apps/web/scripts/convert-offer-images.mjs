// Converts offer photos in public/images/offers/originals/ (.jpg/.jpeg/.png) to public/images/offers/<name>.webp:
// quality 80, max 1600px on the long side. Originals are kept; a WebP newer than its source is skipped.
// Runs before `next build`, or on its own:  node scripts/convert-offer-images.mjs
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
// sharp ships with Next.js (it powers next/image), so it is resolved from there rather than added as a dependency.
const sharp = require(require.resolve('sharp', { paths: [path.dirname(require.resolve('next/package.json'))] }));

// Originals that came with a thin white frame baked in; only the near-white edge rows/columns are removed.
const TRIM_WHITE_FRAME = new Set(['offer-group.jpg']);

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'images', 'offers');
const originals = path.join(dir, 'originals');
if (!fs.existsSync(originals)) process.exit(0);

for (const name of fs.readdirSync(originals)) {
  if (!/\.(jpe?g|png)$/i.test(name)) continue;
  const src = path.join(originals, name);
  const out = path.join(dir, name.replace(/\.(jpe?g|png)$/i, '.webp'));
  if (fs.existsSync(out) && fs.statSync(out).mtimeMs >= fs.statSync(src).mtimeMs) continue;
  const input = TRIM_WHITE_FRAME.has(name) ? await sharp(src).rotate().trim({ background: '#ffffff', threshold: 40 }).toBuffer() : src;
  await sharp(input).rotate().resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toFile(out);
  console.log(`offers: ${name} → ${path.basename(out)}`);
}
