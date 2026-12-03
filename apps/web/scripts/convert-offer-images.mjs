// Converts offer photos in public/images/offers/originals/ (.jpg/.jpeg/.png) to public/images/offers/<name>.webp:
// quality 85, about 1200px wide (portraits at most 1600px tall), and under 250 KB: if a file comes out larger, it is
// re-made 10% smaller until it fits. No other processing (no blur, sharpening or colour filters).
// Originals are kept; a WebP newer than its source is skipped.
// Runs before `next build`, or on its own:  node scripts/convert-offer-images.mjs
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
// sharp ships with Next.js (it powers next/image), so it is resolved from there rather than added as a dependency.
const sharp = require(require.resolve('sharp', { paths: [path.dirname(require.resolve('next/package.json'))] }));

const WIDTH = 1200;
const MAX_HEIGHT = 1600;
const QUALITY = 85;
const MAX_BYTES = 250 * 1024;

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'images', 'offers');
const originals = path.join(dir, 'originals');
if (!fs.existsSync(originals)) process.exit(0);

for (const name of fs.readdirSync(originals)) {
  if (!/\.(jpe?g|png)$/i.test(name)) continue;
  const src = path.join(originals, name);
  const out = path.join(dir, name.replace(/\.(jpe?g|png)$/i, '.webp'));
  if (fs.existsSync(out) && fs.statSync(out).mtimeMs >= fs.statSync(src).mtimeMs) continue;
  let scale = 1;
  let data;
  do {
    data = await sharp(src)
      .rotate()
      .resize({ width: Math.round(WIDTH * scale), height: Math.round(MAX_HEIGHT * scale), fit: 'inside', withoutEnlargement: true })
      .webp({ quality: QUALITY })
      .toBuffer({ resolveWithObject: true });
    scale *= 0.9;
  } while (data.info.size > MAX_BYTES && scale > 0.5);
  fs.writeFileSync(out, data.data);
  console.log(`offers: ${name} → ${path.basename(out)} (${data.info.width}×${data.info.height}, ${Math.round(data.info.size / 1024)} KB)`);
}
