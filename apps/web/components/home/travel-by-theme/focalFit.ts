'use client';

import { useEffect, type RefObject } from 'react';

/**
 * A photo's subject centre as fractions of the photo (fx, fy), and the photo's pixel size (w, h). box (optional): the
 * subject's extent as fractions [x0, y0, x1, y1], so its lowest edge can be kept clear of the curve.
 */
export type Focal = { fx: number; fy: number; w: number; h: number; box?: [number, number, number, number] };

const MAX_ZOOM = 1; // no zoom to reach the target: the photo is drawn just large enough to cover the panel
const FEET_ZOOM = 1.15; // the most it may zoom to lift a subject's lowest edge clear of the curve
const GAP = 16; // px kept clear under the trip text and above the curve / ring
const FEET_GAP = 6; // px kept between the subject's lowest edge and the curve
const PHONE = '(max-width: 900px)';

/** Top edge of the cream curve (`[data-curve]`, the top half of an ellipse) at stage x, in stage px. */
function curveTop(c: HTMLElement, x: number) {
  const a = c.offsetWidth / 2;
  const d = (x - (c.offsetLeft + a)) / a;
  return c.offsetTop + c.offsetHeight - c.offsetHeight * Math.sqrt(Math.max(0, 1 - d * d));
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** The hovered panel's flex-grow (panel.module.css .on): the widest a panel gets, as a share of its resting width. */
export const HOVER_GROW = 1.12;

/**
 * A panel's resting width and left edge in its row (all panels equal), whatever panel is hovered: the photo fit and the
 * text width use these, so a hover only reveals a little more photo and never re-crops it or re-wraps the text.
 * In a column (phones) or a lone panel: its own box.
 */
export function restBox(panel: HTMLElement) {
  const row = panel.parentElement;
  const n = row?.children.length ?? 1;
  if (!row || n < 2 || getComputedStyle(row).flexDirection.startsWith('column')) return { W: panel.offsetWidth, x0: panel.offsetLeft, grow: 1 };
  const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
  const W = (row.clientWidth - gap * (n - 1)) / n;
  const i = Array.prototype.indexOf.call(row.children, panel);
  // The hovered panel's width relative to rest: n·g / (n − 1 + g) of the even share.
  return { W, x0: i * (W + gap), grow: (n * HOVER_GROW) / (n - 1 + HOVER_GROW) };
}

/**
 * Puts the photo's focal point in the middle of the panel's safe area: horizontally centred; vertically centred between
 * the bottom of the trip text and the top of the curve across the panel's middle half (or the arch ring's cards, where
 * they cross it). Phones (no curve): the middle of the strip. The photo keeps covering every visible
 * part of the panel (the strip the curve always hides along the panel's bottom may go uncovered); when it has no
 * spare width or height to slide it stops as close as it can get (no zoom: MAX_ZOOM). If the subject's lowest edge
 * (box) would then dip behind the curve, it zooms in just enough to lift it clear, at most 1.15x (FEET_ZOOM).
 * Applied as object-position plus transform (translate, scale), so it never shifts layout.
 */
function fit(panel: HTMLElement, img: HTMLImageElement, text: HTMLElement, f: Focal) {
  const rest = restBox(panel);
  const H = panel.offsetHeight;
  if (!rest.W || !H) return;
  // A row of two or three photos (data-multi): the photo is drawn in a box of fixed width (the widest frame's), centred
  // in its frame (panel.module.css), so the frame only reveals more or less of it as it widens; the fit is made in that
  // box, centred where the frame's centre is at rest. Other panels: the frame's own resting width, from its left edge.
  const multi = panel.dataset.multi === '1';
  const box = multi ? (img.parentElement?.parentElement as HTMLElement | null) : null;
  const W = multi && box?.offsetWidth ? box.offsetWidth : rest.W;
  const x0 = multi ? rest.x0 + (rest.W - W) / 2 : rest.x0;
  const grow = multi ? 1 : rest.grow;
  let top = 0;
  let bottom = H;
  let hidden = 0; // the band along the panel's bottom that the curve hides everywhere across the panel

  const found = panel.closest('section')?.querySelector<HTMLElement>('[data-curve]');
  const curve = !window.matchMedia(PHONE).matches && found?.offsetWidth ? found : null;
  // The curve and the ring are measured across the frame's resting box (fx0 … fx1), as before.
  const fx0 = rest.x0;
  const fW = rest.W;
  const fx1 = fx0 + fW;
  const cx = curve ? curve.offsetLeft + curve.offsetWidth / 2 : 0;
  if (curve) {
    // The curve may reach below the stage's bottom edge (it is lowered on desktop): measured against the panel's height.
    hidden = Math.max(0, H - curveTop(curve, Math.abs(fx0 - cx) > Math.abs(fx1 - cx) ? fx0 : fx1) - 2);
    top = text.offsetTop + text.offsetHeight + GAP;
    // The curve's highest point across the panel's middle half (where a centred subject sits): it rises towards the
    // stage's centre, so at the panel's centre alone it would be too low for the subject's inner side.
    bottom = curveTop(curve, clamp(cx, fx0 + fW / 4, fx1 - fW / 4));
    const stage = curve.offsetParent as HTMLElement | null;
    if (stage) {
      const st = stage.getBoundingClientRect();
      panel
        .closest('section')
        ?.querySelectorAll<HTMLElement>('[data-ring] a')
        .forEach((card) => {
          if (Number(card.style.opacity || 1) < 0.05) return;
          const r = card.getBoundingClientRect();
          if (r.right - st.left > fx0 + fW / 4 && r.left - st.left < fx1 - fW / 4) bottom = Math.min(bottom, r.top - st.top);
        });
    }
    bottom -= GAP;
    if (bottom < top) bottom = top;
  }

  const tx = W / 2;
  const ty = (top + bottom) / 2;
  const visH = H - hidden; // the photo must reach at least this far down
  const s0 = Math.max(W / f.w, H / f.h); // plain cover
  const need = Math.max(
    s0,
    tx / (f.fx * f.w),
    (W - tx) / ((1 - f.fx) * f.w),
    ty / (f.fy * f.h),
    (visH - ty) / ((1 - f.fy) * f.h),
  );
  const place = (sc: number) => ({
    s: sc,
    // The photo also covers the panel at its widest (hovered), so the extra width only reveals more of it.
    offX: clamp(tx - f.fx * f.w * sc, W * grow - f.w * sc, 0),
    offY: clamp(ty - f.fy * f.h * sc, visH - f.h * sc, 0),
  });
  let p = place(Math.min(need, s0 * MAX_ZOOM));
  // Centred, the subject's lowest edge (box) may dip behind the curve, which rises towards the stage's centre: zoom in
  // just enough to lift it clear (the photo's spare height below the subject grows with it), up to FEET_ZOOM.
  if (curve && f.box) {
    const [bx0, , bx1, by1] = f.box;
    const clearance = (q: ReturnType<typeof place>) =>
      Math.min(
        ...[bx0, bx1].map((u) => curveTop(curve, x0 + q.offX + u * f.w * q.s) - (q.offY + by1 * f.h * q.s + FEET_GAP)),
      );
    while (clearance(p) < 0 && p.s < s0 * FEET_ZOOM) p = place(Math.min(p.s * 1.004, s0 * FEET_ZOOM));
  }
  const { s: sc, offX, offY } = p;
  const z = sc / s0;

  // Split into the cover image's own offset (object-position) and a scale + shift of the image box.
  const ox = clamp(offX / z, W * grow - f.w * s0, 0);
  const oy = clamp(offY / z, H - f.h * s0, 0);
  img.style.objectPosition = `${ox.toFixed(2)}px ${oy.toFixed(2)}px`;
  img.style.transformOrigin = '0 0';
  img.style.transform = `translate(${(offX - z * ox).toFixed(2)}px, ${(offY - z * oy).toFixed(2)}px) scale(${z.toFixed(4)})`;
  img.dataset.zoom = z.toFixed(3);
  img.dataset.miss = Math.round(Math.hypot(offX + f.fx * f.w * sc - tx, offY + f.fy * f.h * sc - ty)).toString();
}

/** Two or three photos: the rising trip block's bottom edge 55px above the curve at the frame's resting centre
 *  (--rise-b, panel.module.css .rise), for every such frame, with or without a focal point. */
function setRiseBottom(panel: HTMLElement) {
  const curve = panel.closest('section')?.querySelector<HTMLElement>('[data-curve]');
  if (!curve?.offsetWidth || window.matchMedia(PHONE).matches) return;
  const { W, x0 } = restBox(panel);
  const H = panel.offsetHeight;
  if (!W || !H) return;
  panel.style.setProperty('--rise-b', `${Math.max(0, H - (curveTop(curve, x0 + W / 2) - 55)).toFixed(1)}px`);
}

export function useRiseBottom(panelRef: RefObject<HTMLElement | null>, multi: boolean) {
  useEffect(() => {
    const panel = panelRef.current;
    if (!multi || !panel) return;
    const run = () => setRiseBottom(panel);
    const ro = new ResizeObserver(run);
    ro.observe(panel);
    window.addEventListener('resize', run);
    // The curve's height follows the stage, which settles after mount.
    const timers = [400, 1200].map((ms) => window.setTimeout(run, ms));
    run();
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', run);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [panelRef, multi]);
}

/**
 * Two or three photos, a photo with no focal point (only an object-position, focus): drawn in the wider, centred box
 * (panel.module.css), the same percentage would crop it differently. This places it in px so the frame at rest shows the
 * same part of it as before (exactly when the photo fills by height, as these do), kept inside the box so the frame at
 * its widest stays covered.
 */
export function useKeepCrop(panelRef: RefObject<HTMLElement | null>, imgRef: RefObject<HTMLImageElement | null>, focus: string | undefined) {
  useEffect(() => {
    const panel = panelRef.current;
    const img = imgRef.current;
    if (focus === undefined || !panel || !img) return;
    const [fxs = '50%', fys = '50%'] = (focus || '50% 50%').split(' ');
    const fx = parseFloat(fxs) / 100;
    const run = () => {
      const box = img.parentElement?.parentElement as HTMLElement | null;
      if (!box || !img.naturalWidth) return;
      const Wb = box.offsetWidth;
      const H = box.offsetHeight;
      const { W } = restBox(panel);
      const s = Math.max(Wb / img.naturalWidth, H / img.naturalHeight);
      const D = img.naturalWidth * s;
      const left = clamp((Wb - W) / 2 - fx * (D - W), Wb - D, 0);
      img.style.objectPosition = `${left.toFixed(2)}px ${fys}`;
    };
    const ro = new ResizeObserver(run);
    ro.observe(panel.parentElement ?? panel);
    img.addEventListener('load', run);
    run();
    return () => {
      ro.disconnect();
      img.removeEventListener('load', run);
    };
  }, [panelRef, imgRef, focus]);
}

/** Keeps a panel photo fitted to its focal point while the panel resizes (hover widening, window resize, fonts). */
export function useFocalFit(
  panelRef: RefObject<HTMLElement | null>,
  imgRef: RefObject<HTMLImageElement | null>,
  textRef: RefObject<HTMLElement | null>,
  focal: Focal | undefined,
) {
  const { fx, fy, w, h, box } = focal ?? { fx: 0, fy: 0, w: 0, h: 0 };
  const boxKey = box?.join(',') ?? '';
  useEffect(() => {
    const panel = panelRef.current;
    const img = imgRef.current;
    const text = textRef.current;
    if (!w || !panel || !img || !text) return;
    const f: Focal = { fx, fy, w, h, box: boxKey ? (boxKey.split(',').map(Number) as Focal['box']) : undefined };
    const run = () => fit(panel, img, text, f);
    const ro = new ResizeObserver(run);
    ro.observe(panel);
    ro.observe(text);
    window.addEventListener('resize', run);
    // The arch ring may still be turning when a theme's panels mount.
    const timers = [400, 1200].map((ms) => window.setTimeout(run, ms));
    run();
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', run);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [panelRef, imgRef, textRef, fx, fy, w, h, boxKey]);
}
