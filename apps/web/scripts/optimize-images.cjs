// Rebuilds the right-sized copies in public/optimized/ from the untouched originals in public/ (see docs/images.md).
//
//   node scripts/optimize-images.cjs              rebuild every copy listed in scripts/optimized-images.json
//   node scripts/optimize-images.cjs <file> ...   add (or rebuild) copies of these originals, paths relative to
//                                                 public/ (e.g. "cover images/new.png"); then point the code at
//                                                 /optimized/<name> and use the width and height it prints.
//
// Rules: longest side at most 2560 px (never enlarged), sRGB, metadata stripped, EXIF orientation applied.
// JPEG and PNG photos -> progressive JPEG q86 (4:4:4 colour; 4:2:0 if that would weigh more than the original);
// WebP -> WebP q88. A foreground mask (covers.json poster.word.mask) is resized to exactly its photo copy's size.
// Originals are only read, never written.
const fs = require('fs');
const path = require('path');
const web = path.resolve(__dirname, '..');
const sharp = require(require.resolve('sharp', { paths: [path.dirname(require.resolve('next/package.json', { paths: [web] }))] }));
const pub = path.join(web, 'public');
const listFile = path.join(__dirname, 'optimized-images.json');
const MAX = 2560;
const JPEG = { quality: 86, mozjpeg: true, progressive: true, chromaSubsampling: '4:4:4' };
const WEBP = { quality: 88, smartSubsample: true, effort: 5 };

const list = fs.existsSync(listFile) ? JSON.parse(fs.readFileSync(listFile, 'utf8')) : [];
const covers = JSON.parse(fs.readFileSync(path.join(web, 'data/destinations/covers.json'), 'utf8'));
const maskOf = {};
for (const v of Object.values(covers)) {
  const m = v.cover && v.cover.poster && v.cover.poster.word && v.cover.poster.word.mask;
  if (m) maskOf[decodeURIComponent(v.cover.src).replace(/^\/(optimized\/)?/, '')] = decodeURIComponent(m).replace(/^\/(optimized\/)?/, '');
}

async function photo(from, to) {
  const src = path.join(pub, from);
  const meta = await sharp(src).metadata();
  const rot = meta.orientation && meta.orientation >= 5;
  const w0 = rot ? meta.height : meta.width;
  const h0 = rot ? meta.width : meta.height;
  const scale = Math.min(1, MAX / Math.max(w0, h0));
  const w = Math.round(w0 * scale);
  const h = Math.round(h0 * scale);
  const webp = /\.webp$/i.test(to);
  const base = () => {
    let p = sharp(src).rotate().toColourspace('srgb');
    return scale < 1 ? p.resize(w, h, { kernel: 'lanczos3' }) : p;
  };
  let buf = webp ? await base().webp(WEBP).toBuffer() : await base().flatten({ background: '#ffffff' }).jpeg(JPEG).toBuffer();
  if (!webp && buf.length >= fs.statSync(src).size * 0.95) buf = await base().flatten({ background: '#ffffff' }).jpeg({ ...JPEG, chromaSubsampling: '4:2:0' }).toBuffer();
  const dst = path.join(pub, to);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.writeFileSync(dst, buf);
  return { w, h, kb: Math.round(buf.length / 1024) };
}

async function mask(from, to, w, h) {
  const buf = await sharp(path.join(pub, from)).resize(w, h, { fit: 'fill', kernel: 'lanczos3' }).png({ compressionLevel: 9 }).toBuffer();
  const dst = path.join(pub, to);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.writeFileSync(dst, buf);
}

(async () => {
  const add = process.argv.slice(2);
  for (const f of add) {
    if (list.some((e) => e.from === f)) continue;
    const to = 'optimized/' + (/\.webp$/i.test(f) ? f : /\.jpe?g$/i.test(f) ? f : f.replace(/\.png$/i, '.jpg'));
    list.push({ from: f, to, width: 0, height: 0 });
    if (maskOf[f]) list.push({ from: maskOf[f], to: 'optimized/' + maskOf[f], width: 0, height: 0, maskOf: f });
  }
  const want = add.length ? list.filter((e) => add.includes(e.from) || add.includes(e.maskOf)) : list;
  const sizes = {};
  for (const e of want.filter((e) => !e.maskOf)) {
    const r = await photo(e.from, e.to);
    Object.assign(e, { width: r.w, height: r.h });
    sizes[e.from] = r;
    console.log(`${e.to}  ${r.w}x${r.h}  ${r.kb} KB`);
  }
  for (const e of want.filter((e) => e.maskOf)) {
    const ph = list.find((p) => p.from === e.maskOf);
    await mask(e.from, e.to, ph.width, ph.height);
    Object.assign(e, { width: ph.width, height: ph.height });
    console.log(`${e.to}  ${ph.width}x${ph.height}  (mask, same size as its photo copy)`);
  }
  fs.writeFileSync(listFile, JSON.stringify(list, null, 1) + '\n');
})();
