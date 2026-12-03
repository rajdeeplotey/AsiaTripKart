// Blur placeholders for the Travel by theme section (homepage, components/home/travel-by-theme): a 16px-wide WebP of
// every panel photo the section can show, so a panel shows a blurred copy of its own photo while the photo loads,
// never a plain colour block. Writes components/home/travel-by-theme/blur.json ({ "/path/to/photo": "data:..." }).
// Run after adding or changing a panel photo:  node scripts/theme-blur.mjs
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const sharp = require(require.resolve('sharp', { paths: [path.dirname(require.resolve('next/package.json'))] }));
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const pub = path.join(root, 'public');

// The section's panel photos: its own folders, the Honeymoon photos, and the files theme-images.ts points at directly.
const dirs = ['images/themes/trips', 'images/themes/bg', 'images/honeymoon',
  ...fs.readdirSync(path.join(pub, 'images/themes')).filter((d) => !['trips', 'bg', 'ring'].includes(d) && fs.statSync(path.join(pub, 'images/themes', d)).isDirectory()).map((d) => `images/themes/${d}`)];
const files = dirs.flatMap((d) => fs.existsSync(path.join(pub, d)) ? fs.readdirSync(path.join(pub, d)).filter((f) => /\.(webp|jpe?g|png)$/i.test(f)).map((f) => `/${d}/${f}`) : []);
const src = fs.readFileSync(path.join(root, 'components/home/travel-by-theme/theme-images.ts'), 'utf8');
for (const m of src.matchAll(/src: '(\/[^']+\.(?:webp|jpe?g|png))'/g)) if (!files.includes(m[1])) files.push(m[1]);

const out = {};
for (const f of files) {
  const file = path.join(pub, decodeURIComponent(f));
  if (!fs.existsSync(file)) continue;
  const buf = await sharp(file).resize(16).webp({ quality: 40 }).toBuffer();
  out[f] = `data:image/webp;base64,${buf.toString('base64')}`;
}
fs.writeFileSync(path.join(root, 'components/home/travel-by-theme/blur.json'), JSON.stringify(out, null, 2) + '\n');
console.log(`${Object.keys(out).length} blur placeholders`);
