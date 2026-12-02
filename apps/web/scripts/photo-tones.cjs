// Writes lib/photo-tones.json: the average colour of every photo the code and data point at, so next/image can show
// that colour in the photo's box while the photo loads (components/ui/Image.tsx). Run after adding photos:
//   node scripts/photo-tones.cjs
// Photos only: SVGs, logos (public/brand) and PNGs with transparency (masks, cut-outs, badges) are left out.
const fs = require('fs');
const path = require('path');
const web = path.resolve(__dirname, '..');
const sharp = require(require.resolve('sharp', { paths: [path.dirname(require.resolve('next/package.json', { paths: [web] }))] }));
const pub = path.join(web, 'public');

const found = new Set();
const walk = (d, test, each) => {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (f === 'node_modules' || f.startsWith('.next')) continue;
    if (fs.statSync(p).isDirectory()) walk(p, test, each);
    else if (test.test(f)) each(p);
  }
};
// Quoted "/....jpg|jpeg|png|webp" strings in the code and data.
for (const d of ['app', 'components', 'lib', 'data', 'hooks']) {
  walk(path.join(web, d), /\.(tsx?|json|mjs)$/, (p) => {
    if (p.endsWith('photo-tones.json')) return;
    const s = fs.readFileSync(p, 'utf8');
    for (const m of s.matchAll(/["'`]\/([^"'`\s]+?\.(?:jpe?g|png|webp))["'`]/gi)) {
      let rel = m[1];
      try { rel = decodeURIComponent(rel); } catch {}
      if (!rel.includes('${')) found.add(rel);
    }
  });
}
// Posters built from a folder name in code (season cards: <videoBase>/<season>-poster.webp).
walk(path.join(pub, 'videos'), /-poster\.webp$/i, (p) => found.add(path.relative(pub, p).split(path.sep).join('/')));

(async () => {
  const out = {};
  for (const rel of [...found].sort()) {
    const file = path.join(pub, rel);
    if (rel.startsWith('brand/') || !fs.existsSync(file)) continue;
    try {
      const meta = await sharp(file).metadata();
      if (meta.hasAlpha) {
        const st = await sharp(file).stats();
        if (st.channels[3] && st.channels[3].min < 250) continue; // real transparency
      }
      const { data } = await sharp(file).removeAlpha().resize(1, 1, { fit: 'fill' }).raw().toBuffer({ resolveWithObject: true });
      out['/' + rel] = '#' + [data[0], data[1], data[2]].map((v) => v.toString(16).padStart(2, '0')).join('');
    } catch {}
  }
  fs.writeFileSync(path.join(web, 'lib/photo-tones.json'), JSON.stringify(out, null, 0).replace(/","/g, '",\n"') + '\n');
  console.log('photos', Object.keys(out).length, '| bytes', fs.statSync(path.join(web, 'lib/photo-tones.json')).size);
})();
