# Renders the realistic Asia map used by components/AsiaJourney.tsx (Mercator, lon 0–190, lat −32–62):
#   public/images/asia-real-day.webp    NASA Blue Marble (public domain) + country borders
#   public/images/asia-real-night.webp  NASA Black Marble city lights (public domain) + borders
#   public/images/asia-clouds.webp      real cloud cover (transparent), wider than the map so it can drift
#   data/asiaRealMap.ts                 projection + country/sea label positions (drawn as crisp SVG text on top)
# Borders: Natural Earth 1:10m admin-0, India point of view (ne_10m_admin_0_countries_ind) so India's
# boundary is shown as per the Survey of India.
# Usage: python3 scripts/make-real-map.py <dir with earth-blue-marble.jpg, earth-night.jpg, clouds.png> <natural-earth geojson dir>
import sys, os, math, json, numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
from scipy.ndimage import map_coordinates
Image.MAX_IMAGE_PIXELS = None
TEX, NE = sys.argv[1], sys.argv[2]
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
LON0, LON1, LAT0, LAT1, PPD = 0.0, 190.0, -32.0, 62.0, 10.0   # wide enough to fill ultra-wide and tall screens
K = PPD * 180 / math.pi
merc = lambda la: math.log(math.tan(math.pi / 4 + math.radians(la) / 2))
MW, MH = (LON1 - LON0) * PPD, (merc(LAT1) - merc(LAT0)) * K
proj = lambda lo, la: ((lo - LON0) * PPD, (merc(LAT1) - merc(la)) * K)
SC = 2.2
OW, OH = int(MW * SC), int(MH * SC)

def reproject(img, sc, lon0=LON0, lon1=LON1, order=3):
    a = np.asarray(img, np.float32); H, W = a.shape[:2]
    ow, oh = int((lon1 - lon0) * PPD * sc), int(MH * sc)
    lon = lon0 + (np.arange(ow) + .5) / (PPD * sc)
    y = (np.arange(oh) + .5) / (K * sc)
    lat = np.degrees(2 * np.arctan(np.exp(merc(LAT1) - y)) - math.pi / 2)
    u = ((lon + 180) % 360) / 360 * W - .5; v = (90 - lat) / 180 * H - .5
    vv, uu = np.meshgrid(v, u, indexing='ij')
    if a.ndim == 2: return map_coordinates(a, [vv, uu], order=order, mode='wrap')
    return np.stack([map_coordinates(a[..., c], [vv, uu], order=order, mode='wrap') for c in range(a.shape[2])], -1)

# ── borders (India point of view) ──
geo = json.load(open(os.path.join(NE, 'ne_10m_admin_0_countries_ind.geojson')))
SS = 2   # supersample
fill = Image.new('L', (OW * SS, OH * SS), 0); line = Image.new('L', (OW * SS, OH * SS), 0)
df, dl = ImageDraw.Draw(fill), ImageDraw.Draw(line)
def rings(g):
    if g['type'] == 'Polygon': yield from g['coordinates']
    else:
        for poly in g['coordinates']: yield from poly
for f in geo['features']:
    for ring in rings(f['geometry']):
        xs = [lo for lo, la in ring]
        if max(xs) < LON0 - 5 or min(xs) > LON1 + 5: continue
        pts = [(proj(lo, max(min(la, 84), -80))[0] * SC * SS, proj(lo, max(min(la, 84), -80))[1] * SC * SS) for lo, la in ring]
        df.polygon(pts, fill=255); dl.line(pts + [pts[0]], fill=255, width=3 * SS, joint='curve')
inner = fill.filter(ImageFilter.MinFilter(11))                      # land shrunk → drops coastlines, keeps land borders
border = np.asarray(line, np.float32) / 255 * (np.asarray(inner, np.float32) / 255)
border = np.asarray(Image.fromarray((border * 255).astype(np.uint8)).resize((OW, OH), Image.LANCZOS), np.float32) / 255
halo = np.asarray(Image.fromarray((border * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2.2)), np.float32) / 255

def finish(rgb, name, line_col, line_a, halo_a):
    out = rgb * (1 - halo[..., None] * halo_a)                       # soft dark halo under the line
    out = out * (1 - border[..., None] * line_a) + np.array(line_col, np.float32) * border[..., None] * line_a
    im = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))
    im.save(os.path.join(R, 'public', 'images', name), 'WEBP', quality=86, method=6)
    print(name, im.size, os.path.getsize(os.path.join(R, 'public', 'images', name)) // 1024, 'KB')

# ── day: Blue Marble ──
day = reproject(Image.open(os.path.join(TEX, 'earth-blue-marble.jpg')).convert('RGB'), SC)
im = Image.fromarray(np.clip(day, 0, 255).astype(np.uint8)).filter(ImageFilter.UnsharpMask(2.2, 70, 2))
# muted "slate" grade: real terrain detail, almost no colour, so the orange flight routes stand out
a = np.asarray(im, np.float32) / 255
lum = (a * np.array([.299, .587, .114], np.float32)).sum(-1, keepdims=True)
lum = np.clip((lum - .04) * 1.35, 0, 1) ** .95                          # lift terrain detail a little
slate_lo, slate_hi = np.array([.03, .05, .095], np.float32), np.array([.56, .61, .69], np.float32)
mono = slate_lo + (slate_hi - slate_lo) * lum
# bring real colour back, but deep and rich: navy-teal oceans, muted green/ochre land, still dark enough for the routes
ocean = (a[..., 2] > a[..., 0] * 1.15) & (lum[..., 0] < .32)
col = np.clip((a - .02) * 1.25, 0, 1)
col[ocean] = col[ocean] * np.array([.35, .7, .9], np.float32) + np.array([.0, .025, .05], np.float32)   # deep teal-navy sea
a = np.clip(mono * .5 + col * .5, 0, 1) * .8                          # half real colour, kept deep so the routes still lead
finish(a * 255, 'asia-real-day.webp', (255, 255, 255), .34, .2)
# ── night: the day image in moonlight + city lights from NASA Black Marble ──
nt = reproject(Image.open(os.path.join(TEX, 'earth-night.jpg')).convert('RGB'), SC)
lights = np.clip((nt[..., 0] - .5 * nt[..., 2] - 3) / 60, 0, 1)
def gblur(a, r): return np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), np.float32) / 255
glow = np.clip(lights * 1.1 + gblur(lights, 3) * 1.4 + gblur(lights, 12) * 1.2, 0, 1.6)
base = day / 255 * np.array([.1, .13, .22], np.float32) + np.array([.01, .016, .034], np.float32)
amber, white = np.array([1.0, .62, .25], np.float32), np.array([1.0, .93, .78], np.float32)
hot = np.clip(lights * 1.6, 0, 1)[..., None]
n = base + (amber * (1 - hot) + white * hot) * (1 - np.exp(-glow * 1.4))[..., None]
im = Image.fromarray(np.clip(n * 255, 0, 255).astype(np.uint8))
finish(np.asarray(im, np.float32), 'asia-real-night.webp', (255, 214, 160), .24, .18)
# ── clouds: wider than the map (lon 6 → 170) so they can drift without showing an edge ──
cl = reproject(Image.open(os.path.join(TEX, 'clouds.png')).convert('RGBA'), 0.85, LON0 - 20, LON1 + 20, order=1)
a = np.clip(cl[..., 3] / 255 * 1.35, 0, 1) ** .85   # whiter, fuller clouds
rgba = np.dstack([np.full_like(a, 255), np.full_like(a, 255), np.full_like(a, 255), a * 255]).astype(np.uint8)
Image.fromarray(rgba, 'RGBA').save(os.path.join(R, 'public', 'images', 'asia-clouds.webp'), 'WEBP', quality=64, method=6)
print('clouds', rgba.shape, os.path.getsize(os.path.join(R, 'public', 'images', 'asia-clouds.webp')) // 1024, 'KB')

# ── labels ──
labels = []
SKIP = {'ESB', 'WSB', 'CYP', 'CYN', 'ISR', 'PSX', 'LBN', 'ETH', 'SDS', 'KEN', 'TZA', 'UKR', 'RWA', 'UGA', 'SDN', 'DJI', 'ERI', 'EGY', 'HKG', 'MAC', 'IOA', 'IOT', 'ATC', 'SYR', 'JOR', 'GEO', 'AZE', 'ARM', 'BHR', 'QAT', 'TLS', 'BRN', 'SGP', 'BLR', 'ZWE', 'MOZ', 'MDG', 'MUS', 'MWI', 'ZMB', 'SOM', 'SOL'}
for f in geo['features']:
    p = f['properties']; lo, la = p.get('LABEL_X'), p.get('LABEL_Y')
    if lo is None or not (LON0 + 3 < lo < LON1 - 3 and LAT0 + 3 < la < LAT1 - 2) or p['LABELRANK'] > 5: continue
    if p['ADM0_A3'] in SKIP: continue
    name = {'KOR': 'South Korea', 'PRK': 'North Korea', 'ARE': 'UAE'}.get(p['ADM0_A3'], p['NAME'])
    x, y = proj(lo, la); labels.append({'n': name, 'x': round(x, 1), 'y': round(y, 1), 'r': p['LABELRANK']})
seas = [('Arabian Sea', 64, 14), ('Bay of Bengal', 88.5, 14.5), ('Indian Ocean', 80, -6), ('South China Sea', 114, 13), ('Philippine Sea', 132, 18), ('Sea of Japan', 135, 40.5), ('Andaman Sea', 96.5, 10.5), ('Persian Gulf', 51.5, 27.3), ('Red Sea', 38.5, 21)]
sea = [{'n': n, 'x': round(proj(lo, la)[0], 1), 'y': round(proj(lo, la)[1], 1)} for n, lo, la in seas]
ts = '// Generated by scripts/make-real-map.py: projection + label positions in map pixels.\n'
ts += f'export const REAL_W = {MW};\nexport const REAL_H = {MH:.3f};\n'
ts += f'const LON0 = {LON0}, LAT1 = {LAT1}, PPD = {PPD}, K = (PPD * 180) / Math.PI;\n'
ts += 'const merc = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));\n'
ts += '/** lon/lat → pixels on the real map (Mercator, matches the rendered images) */\n'
ts += 'export const projectReal = (lon: number, lat: number): [number, number] => [(lon - LON0) * PPD, (merc(LAT1) - merc(lat)) * K];\n'
ts += 'export const CLOUDS_X = -200;   // cloud image starts 20 degrees west of the map\n'
ts += 'export const CLOUDS_W = ' + str((LON1 - LON0 + 40) * PPD) + ';\n'
ts += 'export const COUNTRY_LABELS: { n: string; x: number; y: number; r: number }[] = ' + json.dumps(labels) + ';\n'
ts += 'export const SEA_LABELS: { n: string; x: number; y: number }[] = ' + json.dumps(sea) + ';\n'
open(os.path.join(R, 'data', 'asiaRealMap.ts'), 'w').write(ts)
print('labels', len(labels), [l['n'] for l in labels])
