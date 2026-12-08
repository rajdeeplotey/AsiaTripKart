// White text on glass must stay readable on every photo (4.5:1; 3:1 for an icon such as the heart). The glass recipes
// (glass.module.css) are light, so on a bright photo (a white sky, a pale beach) they are not enough. When a photo has
// loaded, this looks at the part of it behind each glass panel and darkens only that panel, only as much as needed:
//   caption: the navy tint stays at the recipe's .32 when the photo allows, and goes darker only where it must;
//   pill, icon: the white glass stays when it is enough, otherwise it turns to the navy tint (data-tone="dark").
// Markup: the photo's box has data-photo; each panel in it data-glass="caption" | "pill" | "icon". A pill inside a
// caption is measured over that caption. Nothing here runs on the server; without it the recipes stay as they are.

type Rgb = [number, number, number];

const NAVY: Rgb = [14, 30, 50];
const WHITE: Rgb = [255, 255, 255];
const CAPTION_BASE = 0.32;
const PILL_WHITE = 0.22;
const MAX = 0.8;
/** Aim a little above 4.5 and 3: the browser's blur and colour boost move the result slightly. */
const NEED = { caption: 4.7, pill: 4.7, icon: 3.2 } as const;

const lin = (c: number) => { const v = c / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const lum = ([r, g, b]: Rgb) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const contrast = (text: Rgb, bg: Rgb) => { const [a, b] = [lum(text), lum(bg)].sort((x, y) => y - x); return (a! + 0.05) / (b! + 0.05); };
const contrastWithWhite = (bg: Rgb) => contrast(WHITE, bg);
const rgbOf = (css: string): Rgb | null => { const m = css.match(/[\d.]+/g); return m && m.length >= 3 ? [Number(m[0]), Number(m[1]), Number(m[2])] : null; };
const mix = (top: Rgb, under: Rgb, a: number): Rgb => [0, 1, 2].map((i) => top[i]! * a + under[i]! * (1 - a)) as Rgb;

/** The least navy tint, from `from` up, that gives text of this colour (white unless said) `need` over `bg`. */
function tintFor(bg: Rgb, need: number, from: number, text: Rgb = WHITE): number {
  for (let a = from; a < MAX; a += 0.02) if (contrast(text, mix(NAVY, bg, a)) >= need) return Math.round(a * 100) / 100;
  return MAX;
}

/** The brightest 5% of the photo behind a box (the downscaled photo stands in for the glass's blur). */
function brightBehind(px: Uint8ClampedArray, cw: number, ch: number, scale: number, box: { x: number; y: number; w: number; h: number }): Rgb | null {
  const x0 = Math.max(0, Math.floor(box.x * scale)), y0 = Math.max(0, Math.floor(box.y * scale));
  const x1 = Math.min(cw, Math.ceil((box.x + box.w) * scale)), y1 = Math.min(ch, Math.ceil((box.y + box.h) * scale));
  const list: { l: number; c: Rgb }[] = [];
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const i = (y * cw + x) * 4;
    const c: Rgb = [px[i]!, px[i + 1]!, px[i + 2]!];
    list.push({ l: lum(c), c });
  }
  if (!list.length) return null;
  list.sort((a, b) => a.l - b.l);
  return list[Math.min(list.length - 1, Math.floor(list.length * 0.95))]!.c;
}

function setDark(el: HTMLElement, a: number) {
  el.dataset.tone = 'dark';
  el.style.setProperty('--cap-a', String(a));
}

/** Fit every glass panel over this photo. Call when the photo has loaded (next/image onLoad) and after a resize. */
export function fitGlassToPhoto(img: HTMLImageElement) {
  const box = img.closest<HTMLElement>('[data-photo]');
  if (!box || !img.naturalWidth) return;
  const panels = [...box.querySelectorAll<HTMLElement>('[data-glass]')];
  if (!panels.length) return;
  const r = img.getBoundingClientRect();
  if (r.width < 2 || r.height < 2) return;
  try {
    // The photo as drawn (object-fit: cover at its object-position), at a sixth of its size.
    const scale = 1 / 6;
    const cw = Math.max(1, Math.ceil(r.width * scale)), ch = Math.max(1, Math.ceil(r.height * scale));
    const k = Math.max(r.width / img.naturalWidth, r.height / img.naturalHeight);
    const dw = img.naturalWidth * k, dh = img.naturalHeight * k;
    const [px, py] = getComputedStyle(img).objectPosition.split(' ').map((v) => (v.endsWith('%') ? parseFloat(v) / 100 : 0.5));
    const canvas = document.createElement('canvas');
    canvas.width = cw; canvas.height = ch;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) throw new Error('no canvas');
    ctx.drawImage(img, (r.width - dw) * (px ?? 0.5) * scale, (r.height - dh) * (py ?? 0.5) * scale, dw * scale, dh * scale);
    const data = ctx.getImageData(0, 0, cw, ch).data;

    // Captions first: a pill inside a caption sits on the caption's own tint.
    const tints = new Map<HTMLElement, number>();
    const ordered = [...panels].sort((a, b) => Number(b.dataset.glass === 'caption') - Number(a.dataset.glass === 'caption'));
    for (const el of ordered) {
      const p = el.getBoundingClientRect();
      let bg = brightBehind(data, cw, ch, scale, { x: p.left - r.left, y: p.top - r.top, w: p.width, h: p.height });
      if (!bg) continue;
      const parent = el.parentElement?.closest<HTMLElement>('[data-glass="caption"]');
      if (parent && tints.has(parent)) bg = mix(NAVY, bg, tints.get(parent)!);
      const kind = el.dataset.glass as keyof typeof NEED;
      if (kind === 'caption') {
        // The dimmest text in the caption decides (an accent word, such as the gold one in a title, is dimmer than white).
        const dimmest = [...el.querySelectorAll<HTMLElement>('em, strong, b')].map((t) => rgbOf(getComputedStyle(t).color)).filter((c): c is Rgb => !!c).sort((x, y) => lum(x) - lum(y))[0];
        const a = tintFor(bg, NEED.caption, CAPTION_BASE, dimmest && lum(dimmest) < 1 ? dimmest : WHITE);
        tints.set(el, a);
        el.style.setProperty('--cap-a', String(a));
      } else if (contrastWithWhite(mix(WHITE, bg, PILL_WHITE)) >= NEED[kind]) {
        delete el.dataset.tone;
      } else {
        setDark(el, tintFor(bg, NEED[kind], 0.3));
      }
    }
  } catch {
    // A photo the page may not read (another site's file): the safe, darker glass everywhere.
    for (const el of panels) {
      if (el.dataset.glass === 'caption') el.style.setProperty('--cap-a', '0.6');
      else setDark(el, 0.55);
    }
  }
}
