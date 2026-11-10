// Downloads the Thailand page photos from Unsplash (all free under the Unsplash License, checked one by one: each
// photo's page location/caption matches the place named here) and writes:
//   public/images/thailand/<key>.webp   hero 2000px wide, everything else 1600px (next/image serves smaller sizes)
//   data/thailand/images.json           width, height, alt, caption, credit and a tiny blur placeholder per photo
//   public/images/thailand/CREDITS.md   file, photographer, source URL, licence
// Run:  node scripts/thailand-images.mjs   (existing .webp files are kept; delete one to fetch it again)
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
// sharp ships with Next.js (it powers next/image), so it is resolved from there rather than added as a dependency.
const sharp = require(require.resolve('sharp', { paths: [path.dirname(require.resolve('next/package.json'))] }));

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'public', 'images', 'thailand');
const dataFile = path.join(root, 'data', 'thailand', 'images.json');

// key | Unsplash CDN id | caption (the place shown) | alt text | photographer | profile handle | photo page id | width
const PHOTOS = [
  ['hero-phi-phi-sunrise', '1506665531195-3566af2b4dfa', 'Phi Phi Islands', 'Golden sunrise over the twin bays of Koh Phi Phi Don, boats moored below green limestone hills', 'Evan Krause', 'evankrause_', 'BU6lABNbTpA', 2000],
  ['phang-nga-james-bond-island', '1682517164517-90f56a89743b', 'James Bond Island, Phang Nga Bay', 'The limestone pinnacle of James Bond Island (Khao Tapu) in Phang Nga Bay', 'Martti Salmi', 'marttisalmi', '9mhfEEjKIm8'],
  ['phang-nga-bay-karst', '1674043549153-fd19e38b5197', 'Phang Nga Bay', 'A forested limestone karst rising from the green water of Phang Nga Bay', 'Jo Barnes', 'yourlifestylebusiness', '2TOzUrb_m0k'],
  ['maya-bay-boats', '1534008897995-27a23e859048', 'Maya Bay, Phi Phi Leh', 'Boats on the turquoise water of Maya Bay between limestone cliffs', 'Mulberry Digital', 'mulberrydigital', 'TejFa7VW5e4'],
  ['maya-bay-beach', '1655921779872-6e7d3b34cfb1', 'Maya Bay, Phi Phi Leh', 'Visitors walking on the white sand of Maya Bay with the Phi Phi cliffs behind', 'Lucas Hemingway', 'lucasmahrk', 'J7cEYPMEDT4'],
  ['phi-phi-ley-cliffs', '1589211059547-2dc456fd0be0', 'Koh Phi Phi Leh', 'A boat in the clear water between the sheer cliffs of Koh Phi Phi Leh', 'Miltiadis Fragkidis', '_miltiadis_', 'qRJXGU3Ten4'],
  ['grand-palace', '1586098311577-520120ba3df3', 'Grand Palace, Bangkok', 'The golden chedi and red-and-green roofs of the Grand Palace in Bangkok', 'Sung Shin', 'ironstagram', 'KipWnQeqUhc'],
  ['grand-palace-hall', '1763654661821-f90c936d4677', 'Grand Palace, Bangkok', 'An ornate throne hall of the Grand Palace, Bangkok, behind clipped topiary', 'Rowan Heuvel', 'insolitus', '7iXUMw0BG5s'],
  ['wat-arun', '1613672803979-a6edfc5a179b', 'Wat Arun, Bangkok', 'The central prang of Wat Arun on the bank of the Chao Phraya river in Bangkok', 'Anantachai Saothong', 'thisismanta', '0DKDTSFBXc8'],
  ['wat-arun-sunset', '1762950297550-1d8d7cce12ae', 'Wat Arun, Bangkok', 'Wat Arun lit up at sunset across the Chao Phraya river', 'Haley Hong', 'hong_amateurish', 'MKVGJ4d3E6c'],
  ['bangkok-skyline', '1523731407965-2430cd12f5e4', 'Bangkok', 'The Bangkok skyline around Sukhumvit Road at twilight', 'Andreas Brücker', 'andreasbruecker', 'g5Uh7nP60FA'],
  ['floating-market', '1692640480932-7d33837179de', 'Damnoen Saduak Floating Market', 'A vendor in a boat loaded with bananas at Damnoen Saduak Floating Market', 'Giusi Borrasi', 'giusiborrasi', 'zyXbRgPOW70'],
  ['pattaya-beach', '1599851245208-c1e43c053710', 'Pattaya Beach', 'A boat in the bay off Pattaya Beach with the city skyline behind', 'Hadi Mazumder', 'hadimazumderbd', 'Q6dB5Z6hJqA'],
  ['pattaya-aerial', '1625492206717-61c584a8b11e', 'Pattaya Beach', 'Aerial view of the curve of Pattaya Beach and the city', 'Ryutaro Uozumi', 'ryutarouozumi', 'QayxhLotMvM'],
  ['pattaya-viewpoint', '1733995416168-daa366572b2c', 'Pattaya View Point', 'Pattaya bay seen from the Pattaya View Point on Pratumnak Hill', 'Prashant', 'prashantbrahmbhatt', '4FdJe2l3Y_s'],
  ['sanctuary-of-truth', '1752543523228-63068b60497f', 'Sanctuary of Truth, Pattaya', 'The carved wooden spires of the Sanctuary of Truth in Pattaya', 'Vishal Chokkala', 'vishalcross36', 'CNgtP83Ymy4'],
  ['sanctuary-of-truth-carvings', '1680612237778-7eedb2c4d1ef', 'Sanctuary of Truth, Pattaya', 'Hand-carved wooden figures inside the Sanctuary of Truth, Pattaya', 'Els Lavina', 'elslavina', 'Uf3kBtJFdxQ'],
  ['phuket-big-buddha', '1653409918364-7491fa4c12fe', 'Big Buddha, Phuket', 'The white marble Big Buddha on its hilltop above Karon, Phuket', 'Dominic Trier', 'domint', 'q8cKhznDHtY'],
  ['phuket-big-buddha-coast', '1757489810186-0456b4aa61ba', 'Big Buddha, Phuket', 'The Big Buddha of Phuket looking out over the Andaman coastline', 'Aleksandr Galichkin', 'axga', 'zUaHwkdSe0A'],
  ['phuket-old-town', '1684083338842-ee04a0ff8335', 'Phuket Old Town', 'Colourful Sino-Portuguese shophouses in Phuket Old Town', 'Sadiq Ahmad', 'dearsadiq', '4fHhzdafw_k'],
  ['railay-beach', '1664542777435-be75eb20ecd5', 'Railay Beach, Krabi', 'Longtail boats on Railay Beach, Krabi, below towering limestone cliffs', 'Steven Watson', 'ottz0', 'TAU5HLTy8eg'],
  ['chiang-mai-temple', '1565613529354-0c556b29b9a4', 'Chiang Mai', 'A Lanna-style temple hall with tiered roofs in Chiang Mai', 'Reiseuhu', 'reiseuhu', 'onM72DaBLrA'],
  ['chiang-mai-chedi', '1728892570095-0286ccac36cf', 'Chiang Mai', 'A woman walking past an old golden-topped chedi in Chiang Mai', 'Teodor Kuduschiev', 'teodorpk', '-sLWN5J-AWI'],
  ['doi-suthep', '1725107227991-9e3195edf9b1', 'Doi Suthep, Chiang Mai', 'The golden chedi of Wat Phra That Doi Suthep framed by a temple archway', 'Nat Weerawong', 'nathadej', 'ZmvuHreuHdo'],
  ['white-temple', '1665068544579-d7f205864911', 'White Temple, Chiang Rai', 'The white spires of Wat Rong Khun, the White Temple, in Chiang Rai', 'Sacha Jittananusart', null, '1PEHFdZrZ-k'],
  ['elephants-chiang-mai', '1611605834890-a4f92858c823', 'Elephant sanctuary, Chiang Mai', 'A visitor walking beside a mother elephant and calf at a sanctuary near Chiang Mai', 'Craig McKay', 'ccmckay91', '3OhyP0pRGZM'],
  ['elephants-river', '1551350952-b53990fa38b4', 'Elephant sanctuary, Chiang Mai', 'Two elephants by the water at an elephant sanctuary near Chiang Mai', 'Kym Ellis', 'kymellis', 'i_OQaKriglk'],
  ['koh-samui-beach', '1775476764290-7b9af9d4cab6', 'Koh Samui', 'Turquoise water lapping a white-sand beach on Koh Samui', 'Seongjin Park', 'parkseongjin', 'w4c3iyofCuo'],
  ['koh-samui-coast', '1572529593091-6c05c37cacc7', 'Koh Samui', 'Palm-backed sand and calm sea on the Koh Samui coast', 'Yavor Punchev', 'yavor', 'EerfoqyC7aM'],
  ['songkran', '1775527798469-2714ade488c0', 'Songkran, Bangkok', 'Crowds in a street water fight during the Songkran festival in Bangkok', 'CJ', 'c_j_', 'vI5K-7FVK-8'],
  ['loy-krathong', '1766430310165-0b19fb2c45e2', 'Loy Krathong, Chiang Mai', 'Flower krathongs floating on the water for Loy Krathong in Chiang Mai', 'Fabio & Muri', 'fabio2304', 'PGpnr2dSPWE'],
  ['street-food', '1758346975340-b817918e04cd', 'Thai street food', 'A cook preparing dishes at a Thai street-food stall', 'Kelvin Zyteng', 'zyteng', '9P-VpIoLc8c'],
];

fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(path.dirname(dataFile), { recursive: true });

const manifest = {};
for (const [key, id, caption, alt, photographer, handle, pageId, width = 1600] of PHOTOS) {
  const out = path.join(outDir, `${key}.webp`);
  if (!fs.existsSync(out)) {
    const res = await fetch(`https://images.unsplash.com/photo-${id}?w=${width}&q=85&fm=jpg&fit=max`);
    if (!res.ok) throw new Error(`${key}: HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    await sharp(buf).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 78 }).toFile(out);
    console.log(`thailand: ${key}.webp`);
  }
  const meta = await sharp(out).metadata();
  const blur = await sharp(out).resize(16).webp({ quality: 40 }).toBuffer();
  manifest[key] = {
    src: `/images/thailand/${key}.webp`,
    width: meta.width,
    height: meta.height,
    alt,
    caption,
    blurDataURL: `data:image/webp;base64,${blur.toString('base64')}`,
    credit: { photographer, profile: handle ? `https://unsplash.com/@${handle}` : null, source: `https://unsplash.com/photos/${pageId}` },
  };
}
fs.writeFileSync(dataFile, JSON.stringify(manifest, null, 2) + '\n');

const rows = PHOTOS.map(([key, , caption, , photographer, handle, pageId]) =>
  `| ${key}.webp | ${caption} | ${photographer}${handle ? ` (@${handle})` : ''} | https://unsplash.com/photos/${pageId} | Unsplash License |`);
fs.writeFileSync(path.join(outDir, 'CREDITS.md'), `# Thailand page photo credits

All photos are from Unsplash under the [Unsplash License](https://unsplash.com/license) (free for commercial use, no
attribution required; credited here anyway). Each was checked against its Unsplash page (location / caption) so the
caption matches the place shown. Files are made by \`scripts/thailand-images.mjs\` (WebP, hero 2000px, others 1600px).

| File | Shows | Photographer | Source | Licence |
| --- | --- | --- | --- | --- |
${rows.join('\n')}
`);
console.log(`thailand: ${PHOTOS.length} photos, manifest → data/thailand/images.json`);
