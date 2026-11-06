'use client';

/**
 * "Where will Asia take you next?": scroll-scrubbed real satellite map of Asia (v7.1).
 * Day (light mode): NASA Blue Marble. Night (dark mode): NASA Black Marble city lights.
 * Country borders follow India's official boundary. No country names, so the flights stay the focus.
 * The map itself holds still: you scroll in, then the flights, photos and info play over it.
 * Per scroll frame we only update transforms, pathLength and opacities (no layout, no React re-render).
 */

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue,
} from 'framer-motion';
import { REAL_H as MAP_H, REAL_W as MAP_W, projectReal } from '@/data/asiaRealMap';
import { ORIGIN, STOPS, type JourneyStop } from '@/data/journey';
import { track } from '@/lib/analytics';
import './asia-journey.css';

const NIGHT_MAP = '/images/asia-real-night.webp';   // python3 scripts/make-real-map.py
const DAY_MAP = '/images/asia-real-day.webp';
/** Rounded so Node (SSR) and the browser agree to the last digit; Math.log/tan can differ between engines and break hydration. */
const project = (lon: number, lat: number): [number, number] => projectReal(lon, lat).map((v) => Math.round(v * 100) / 100) as [number, number];
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

type Pt = [number, number];
const N = STOPS.length;
// timeline (fraction of the section's scroll)
const INTRO = 0.1;                    // intro clears
const FLY0 = 0.1, FLY1 = 0.45;        // all six flights take off from Delhi together
const TOUR = 0.47, OUTRO = 0.9;      // then each destination gets its moment, one by one
const SEG = (OUTRO - TOUR) / N;
const segStart = (i: number) => TOUR + i * SEG;
const STAGGER = 0.014;               // planes leave a moment apart, like a real departures wave
// Scroll distance (vh) behind that timeline: the intro and flights keep their pace, while each destination gets a
// long stretch of its own that moves slowly while it is centred, so a quick wheel spin can't skip one.
const PRE_VH = 170, STOP_VH = 80, POST_VH = 36;
const SCROLL_VH = PRE_VH + N * STOP_VH + POST_VH;
const STOP_IN = [0, 0.3, 0.7, 1], STOP_OUT = [0, 0.4, 0.6, 1];   // within a stop: brisk in, slow hold, brisk out
/** real scroll fraction → timeline fraction */
const PROGRESS_IN = [0, PRE_VH / SCROLL_VH, ...STOPS.flatMap((_, i) => STOP_IN.slice(1).map((k) => (PRE_VH + (i + k) * STOP_VH) / SCROLL_VH)), 1];
const PROGRESS_OUT = [0, TOUR, ...STOPS.flatMap((_, i) => STOP_OUT.slice(1).map((k) => TOUR + (i + k) * SEG)), 1];
/** real scroll fraction where destination i is centred */
const stopFrac = (i: number) => (PRE_VH + (i + 0.5) * STOP_VH) / SCROLL_VH;
const flyWin = (i: number): [number, number] => [FLY0 + i * STAGGER, FLY1 - (N - 1 - i) * STAGGER * 0.4];
/** ease-in-out: slow take-off, cruise, gentle landing */
const smooth = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const fmtINR = (n: number) => new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(n);

// ── Geometry in map pixels (static) ─────────────────────────────────────────
const O: Pt = project(ORIGIN.lon, ORIGIN.lat);
const P: Pt[] = STOPS.map((s) => project(s.lon, s.lat));
const C: Pt[] = P.map((p) => {
  const dx = p[0] - O[0], dy = p[1] - O[1], len = Math.hypot(dx, dy) || 1;
  let nx = -dy / len, ny = dx / len;
  if (ny > 0) { nx = -nx; ny = -ny; }
  return [(O[0] + p[0]) / 2 + nx * len * 0.28, (O[1] + p[1]) / 2 + ny * len * 0.28];
});
const bez = (i: number, t: number): Pt => {
  const a = O, c = C[i]!, b = P[i]!, u = 1 - t;
  return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]];
};
const bezAngle = (i: number, t: number) => {
  const a = O, c = C[i]!, b = P[i]!;
  return (Math.atan2(2 * (1 - t) * (c[1] - a[1]) + 2 * t * (b[1] - c[1]), 2 * (1 - t) * (c[0] - a[0]) + 2 * t * (b[0] - c[0])) * 180) / Math.PI;
};
const ARC = STOPS.map((_, i) => `M${O[0]},${O[1]} Q${C[i]![0]},${C[i]![1]} ${P[i]![0]},${P[i]![1]}`);
// bounds of the whole network (incl. arc peaks) → steady camera framing
const NET = (() => {
  const pts: Pt[] = [O, ...P, ...STOPS.map((_, i) => bez(i, 0.5))];
  const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
  return { x0: Math.min(...xs) - 40, x1: Math.max(...xs) + 50, y0: Math.min(...ys) - 40, y1: Math.max(...ys) + 50 };
})();

const C0: Pt = [(NET.x0 + NET.x1) / 2, (NET.y0 + NET.y1) / 2];
const FOCUS: Pt[] = STOPS.map((_, i) => bez(i, 0.62));
const ease = (t: number) => t * t * (3 - 2 * t);

// each destination's own light colour: the spotlight glows in it while that place is on screen
const HUE: Record<string, string> = { dubai: '#F2B35A', maldives: '#3FD6D0', thailand: '#FFD84A', vietnam: '#4FD18B', bali: '#FF7FA0', japan: '#FF9EB8' };
/** where the spotlight is: rests on each destination, glides to the next in the last 22% of its turn */
const spotAt = (v: number): Pt => {
  if (v <= TOUR) return P[0]!;
  const k = Math.min(N - 1, Math.floor((v - TOUR) / SEG));
  const t = clamp01(((v - TOUR) / SEG - k - 0.78) / 0.22);
  const a = P[k]!, b = P[Math.min(N - 1, k + 1)]!, e = ease(t);
  return [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e];
};

// a few big cities that softly twinkle on the night map
const TWINKLE: Pt[] = ([[72.88, 19.07], [88.36, 22.57], [77.59, 12.97], [90.41, 23.81], [121.47, 31.23], [116.4, 39.9], [113.26, 23.13], [126.98, 37.57], [135.5, 34.69], [121.56, 25.03], [106.66, 10.76], [101.69, 3.14], [103.82, 1.35], [106.85, -6.21], [120.98, 14.6], [51.39, 35.69], [46.72, 24.69], [67, 24.86], [74.35, 31.55], [104.07, 30.67]] as Pt[]).map(([lo, la]) => project(lo, la));

const SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** [11,12,1,2,3] → "Nov–Mar"; [10,11,12,3,4] → "Oct–Dec, Mar–Apr" */
const monthRange = (ms: number[]) => {
  const on = new Set(ms), runs: [number, number][] = [];
  const start = Array.from({ length: 12 }, (_, k) => k + 1).find((m) => !on.has(((m + 10) % 12) + 1) && on.has(m));
  if (!start) return 'All year';
  for (let k = 0, m = start; k < 12; k++, m = (m % 12) + 1) {
    if (!on.has(m)) continue;
    const prev = ((m + 10) % 12) + 1;
    if (on.has(prev) && runs.length) runs[runs.length - 1]![1] = m; else runs.push([m, m]);
  }
  return runs.map(([a, b]) => (a === b ? SHORT[a - 1] : `${SHORT[a - 1]}\u2060–\u2060${SHORT[b - 1]}`)).join(', ');
};

/* ── Route: all flights draw together; during the tour the active one glows, the rest stay as a quiet network ── */
function Route({ i, p, inv }: { i: number; p: MotionValue<number>; inv: number }) {
  const [f0, f1] = flyWin(i);
  const s = segStart(i);
  const tAt = (v: number) => smooth(clamp01((v - f0) / (f1 - f0)));
  const pathLength = useTransform(p, tAt);
  // flying: full brightness → tour: bright only on its turn → outro: whole network softly lit
  const base = useTransform(p, [f0, f0 + 0.004, TOUR - 0.01, TOUR + 0.01, OUTRO, OUTRO + 0.04], [0, 1, 1, 0.38, 0.38, 0.75]);
  const glow = useTransform(p, (v: number) => {
    if (v < TOUR) return v > f0 && v < f1 + 0.02 ? 1 : Math.max(0, 1 - (v - f1 - 0.02) * 25);
    return clamp01(Math.min((v - s) / (SEG * 0.12), (s + SEG - v) / (SEG * 0.12)));
  });
  const tourGlow = useTransform(p, [s - 0.001, s + SEG * 0.1, s + SEG * 0.85, s + SEG], [0, 1, 1, 0]);
  const plane = useTransform(p, (v: number) => {
    const t = tAt(v);
    const [x, y] = bez(i, t);
    // rounded: framer-motion's SSR prints the angle to 3 decimals but the client uses full precision → hydration mismatch
    return { x, y, r: Math.round((bezAngle(i, Math.min(t, 0.995)) + 90) * 100) / 100, o:t > 0.002 && t < 0.998 ? 1 : 0 };
  });
  const px = useTransform(plane, (v: any) => v.x);
  const py = useTransform(plane, (v: any) => v.y);
  const pr = useTransform(plane, (v: any) => v.r);
  const po = useTransform(plane, (v: any) => v.o);
  return (
    <g>
      <motion.path d={ARC[i]} className="aj-arc-glow" style={{ pathLength, opacity: glow }} />
      <motion.path d={ARC[i]} className="aj-arc" style={{ pathLength, opacity: base }} />
      <motion.path d={ARC[i]} className="aj-arc is-hot" style={{ pathLength, opacity: glow }} />
      {/* during its turn, light pulses keep flowing along the route so the map never feels still */}
      <motion.g style={{ opacity: tourGlow }}>
        {[0, 1.3].map((d) => (
          <circle key={d} r={3.2 * inv} className="aj-comet">
            <animateMotion dur="2.6s" begin={`${d}s`} repeatCount="indefinite" path={ARC[i]} rotate="auto" />
          </circle>
        ))}
      </motion.g>
      <motion.g style={{ x: px, y: py, opacity: po }}>
        <motion.g style={{ rotate: pr, scale: inv }}>
          <circle r="15" className="aj-plane-glow" />
          <path className="aj-plane" d="M0 -11 L2.2 -3.4 L10 1.4 L10 3.6 L2.2 1.6 L1.6 7 L4 9 L4 10.6 L0 9.6 L-4 10.6 L-4 9 L-1.6 7 L-2.2 1.6 L-10 3.6 L-10 1.4 L-2.2 -3.4 Z" />
        </motion.g>
      </motion.g>
    </g>
  );
}

function Pin({ i, p, inv }: { i: number; p: MotionValue<number>; inv: number }) {
  const [, f1] = flyWin(i);
  const s = segStart(i);
  const scale = useTransform(p, [f1 - 0.012, f1 + 0.006], [0.3, 1]);
  const ring = useTransform(p, [s, s + SEG * 0.1, s + SEG * 0.9, s + SEG], [0, 1, 1, 0]);
  const label = useTransform(p, [f1 - 0.01, f1 + 0.01, TOUR, s, s + SEG * 0.1, s + SEG * 0.9, s + SEG], [0, 1, 1, 0.6, 1, 1, 0.6]);
  const below = STOPS[i]!.lat < 8;
  return (
    <g transform={`translate(${P[i]![0]} ${P[i]![1]}) scale(${inv})`}>
      <motion.g style={{ opacity: ring }}>
        <circle r="22" className="aj-pin-ring" />
        <circle r="22" className="aj-pin-ring is-2" />
      </motion.g>
      <motion.g style={{ scale }}>
        <circle r="9" className="aj-pin-halo" />
        <circle r="4.5" className="aj-pin" />
      </motion.g>
      <motion.text className="aj-pin-label" y={below ? 28 : -16} textAnchor="middle" style={{ opacity: label }}>{STOPS[i]!.name}</motion.text>
    </g>
  );
}

/* ── Photo pin: a postcard pops out of the pin on landing, then shrinks to a small round photo that stays ── */
function PhotoPin({ i, stop, p, inv }: { i: number; stop: JourneyStop; p: MotionValue<number>; inv: number }) {
  const s = segStart(i);
  const arrive = s + SEG * 0.04;
  const big = useTransform(p, [s, s + SEG * 0.16, s + SEG * 0.88, s + SEG * 0.98], [0, 1, 1, 0]);
  const bigScale = useTransform(big, [0, 1], [0.3, 1]);
  const bigY = useTransform(p, [arrive, s + SEG * 1.02], [6, -6]);
  const small = useTransform(p, [s + SEG * 0.95, s + SEG * 1.05], [0, 1]);
  const tilt = i % 2 ? 4 : -4;
  return (
    <div className={`aj-photo${stop.lon > 125 ? ' is-left' : ''}`} style={{ left: P[i]![0], top: P[i]![1], transform: `scale(${inv})` }}>
      <motion.div className="aj-photo__card" style={{ opacity: big, scale: bigScale, y: bigY, rotate: tilt }}>
        <Image src={stop.image} alt="" fill sizes="160px" className="aj-photo__img" />
        <span className="aj-photo__price">from ₹{fmtINR(stop.priceFrom)}</span>
      </motion.div>
      <motion.div className="aj-photo__dot" style={{ opacity: small, scale: small }}>
        <Image src={stop.image} alt="" fill sizes="40px" className="aj-photo__img" />
      </motion.div>
    </div>
  );
}

/* ── Spotlight: darkens the map around the active destination and lights it in that place's colour ── */
type Fit = { tx: number; ty: number; S: number; w: number; h: number; mobile: boolean; ready: boolean };
/* Drawn over the whole stage (not inside the map), so the dark layer always reaches every edge of the screen
   wherever the active destination is. Only repaints while the light glides between destinations. */
function Spotlight({ p, follow, fitRef }: { p: MotionValue<number>; follow: MotionValue<number>; fitRef: { current: Fit } }) {
  const backgroundImage = useTransform([p, follow], ([v, fx]: number[]) => {
    const f = fitRef.current, [mx, my] = spotAt(v!);
    const x = Math.round(f.tx + (mx + fx!) * f.S), y = Math.round(f.ty + my * f.S), k = f.S;
    return `radial-gradient(circle at ${x}px ${y}px, rgba(3,8,18,0) 0, rgba(3,8,18,0) ${Math.round(120 * k)}px, rgba(3,8,18,.2) ${Math.round(300 * k)}px, rgba(3,8,18,.32) ${Math.round(620 * k)}px)`;
  });
  const opacity = useTransform(p, [TOUR - 0.03, TOUR + 0.01, OUTRO, OUTRO + 0.04], [0, 1, 1, 0]);
  return <motion.div className="aj-spot" style={{ backgroundImage, opacity }} aria-hidden="true" />;
}
function Glow({ i, p }: { i: number; p: MotionValue<number> }) {
  const s = segStart(i);
  const opacity = useTransform(p, [s - SEG * 0.05, s + SEG * 0.12, s + SEG * 0.82, s + SEG * 1.02], [0, 1, 1, 0]);
  const scale = useTransform(p, [s, s + SEG], [0.85, 1.1]);
  const hue = HUE[STOPS[i]!.id];
  return <motion.div className="aj-glow" style={{ left: P[i]![0], top: P[i]![1], opacity, scale, background: `radial-gradient(circle, ${hue}2E 0%, ${hue}0F 38%, transparent 65%)` }} aria-hidden="true" />;
}

/* ── Side card (desktop): the destination slides in on the left with all its details ── */
const CARD = { left: 32, w: 320, h: 486 };
/** card sits centred in the stage */
const cardTop = (h: number) => Math.max(16, (h - CARD.h) / 2);
function SideCard({ i, stop, p }: { i: number; stop: JourneyStop; p: MotionValue<number> }) {
  const s = segStart(i);
  const a = s, b = s + SEG * 0.16, c = s + SEG * 0.86, e = s + SEG * 0.98;
  const opacity = useTransform(p, [a, b, c, e], [0, 1, 1, 0]);
  const x = useTransform(p, [a, b, c, e], [-70, 0, 0, 0]);
  const y = useTransform(p, [a, b, c, e], [0, 0, 0, -36]);
  const img = useTransform(p, [a, e], [1.22, 1.02]);
  const reveal = useTransform(p, [a, b], [100, 0]);
  const clipPath = useTransform(reveal, (v: number) => `inset(0 ${v}% 0 0 round 18px)`);
  const pointerEvents = useTransform(opacity, (o: number) => (o > 0.6 ? 'auto' : 'none'));
  return (
    <motion.article className="aj-side" style={{ opacity, x, y, pointerEvents }} aria-label={stop.name}>
      <motion.div className="aj-side__photo" style={{ clipPath }}>
        <motion.div className="aj-side__img" style={{ scale: img }}>
          {stop.video ? (
            <video src={stop.video} poster={stop.image} muted loop playsInline autoPlay preload="none" />
          ) : (
            <Image src={stop.image} alt={`${stop.name}, ${stop.country}`} fill sizes="300px" />
          )}
        </motion.div>
        <span className="aj-side__count">{String(i + 1).padStart(2, '0')}<small>/{String(N).padStart(2, '0')}</small></span>
      </motion.div>
      <div className="aj-side__body">
        <p className="aj-side__country">{stop.country}</p>
        <h3 className="aj-side__name">{stop.name}</h3>
        <p className="aj-side__tag">{stop.tagline}</p>
        <ul className="aj-side__places" aria-label="Popular places">
          {stop.places.map((pl) => <li key={pl}>{pl}</li>)}
        </ul>
        <dl className="aj-side__facts">
          <div><dt>Flight</dt><dd>{stop.flight}</dd></div>
          <div><dt>Visa</dt><dd>{stop.visa}</dd></div>
          <div><dt>Best</dt><dd>{monthRange(stop.bestMonths)}</dd></div>
        </dl>
        <div className="aj-side__foot">
          <p className="aj-side__from"><span>from</span><b>₹{fmtINR(stop.priceFrom)}</b><small>per person</small></p>
          <Link href={stop.href} className="aj-side__cta" onClick={() => track('asia_journey_explore', { destination: stop.id })}>
            Explore <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </Link>
        </div>
      </div>
    </motion.article>
  );
}

/* ── Info strip: one slim bar at the bottom, the map stays the hero ─────────── */
function InfoBar({ i, stop, p, mobile }: { i: number; stop: JourneyStop; p: MotionValue<number>; mobile: boolean }) {
  const s = segStart(i);
  const a = s + SEG * 0.02, b = s + SEG * 0.16, c = s + SEG * 0.88, e = s + SEG * 0.99;
  const opacity = useTransform(p, [a, b, c, e], [0, 1, 1, 0]);
  const y = useTransform(p, [a, b, c, e], mobile ? [26, 4, -4, -18] : [24, 4, -4, -18]);
  const pointerEvents = useTransform(opacity, (o: number) => (o > 0.6 ? 'auto' : 'none'));
  return (
    <motion.article className="aj-bar" style={{ opacity, y, pointerEvents }}>
      <div className="aj-bar__name">
        <p className="aj-bar__country">{stop.country} <span>· {i + 1}/{N}</span></p>
        <h3>{stop.name}</h3>
        <p className="aj-bar__places">{stop.places.join(' · ')}</p>
      </div>
      <dl className="aj-bar__facts">
        <div><dt>Flight</dt><dd>{stop.flight}</dd></div>
        <div><dt>Visa</dt><dd>{stop.visa}</dd></div>
        <div><dt>Best</dt><dd>{monthRange(stop.bestMonths)}</dd></div>
        <div className="aj-bar__opt"><dt>vs IST</dt><dd>{stop.timeDiff}</dd></div>
      </dl>
      <div className="aj-bar__buy">
        <p className="aj-bar__price"><span>from</span><b>₹{fmtINR(stop.priceFrom)}</b></p>
        <Link href={stop.href} className="aj-bar__cta" onClick={() => track('asia_journey_explore', { destination: stop.id })}>
          Explore
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </Link>
      </div>
    </motion.article>
  );
}

/* ── Section ───────────────────────────────────────────────────────────────── */
export function AsiaJourney({ offersHref = '#offers', skipHref = '#handpicked-deals' }: { offersHref?: string; skipHref?: string }) {
  const reduce = useReducedMotion();
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState<Fit>({ tx: 0, ty: 0, S: 1, w: 1, h: 1, mobile: false, ready: false });
  const fitRef = useRef(fit);
  fitRef.current = fit;
  const [active, setActive] = useState(-1);
  const [month, setMonth] = useState<number | null>(null);
  useEffect(() => { setMonth(new Date().getMonth() + 1); }, []);
  // the map waits until the section is within one screen (native lazy loading starts 1250–2500px out,
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = section.current;
    if (!el || near) return;
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) setNear(true); }, { rootMargin: '100% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [near, reduce]);

  // the map holds still: fill the screen with it and keep every route clear of the info strip
  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth, h = el.clientHeight, mobile = w < 860;
      const bw = NET.x1 - NET.x0, bh = NET.y1 - NET.y0;
      // safe area (px) that every route, pin and postcard must stay inside
      const L = mobile ? 0.02 * w : CARD.left + CARD.w + Math.max(40, 0.03 * w);   // room for the side card
      const R = mobile ? 0.98 * w : w - (w < 1100 ? 70 : 190);           // room for the destination rail
      const T = mobile ? 0.1 * h : Math.min(130, 0.16 * h);               // room for postcards above top pins
      const B = mobile ? 0.7 * h : h - Math.min(70, 0.09 * h);             // desktop: info lives in the side card now
      const S = mobile ? (B - T) / bh : Math.min((R - L) / bw, (B - T) / bh);
      // centre the network in the safe area; nudge toward covering the screen only if no route leaves it
      const fitAxis = (lo: number, hi: number, n0: number, n1: number, size: number, total: number) => {
        let t = (lo + hi) / 2 - ((n0 + n1) / 2) * S;
        const keep: [number, number] = [hi - n1 * S, lo - n0 * S];        // network stays inside the safe area
        const cover: [number, number] = [total - size * S, 0];            // map covers the screen
        const a = Math.max(keep[0], cover[0]), b = Math.min(keep[1], cover[1]);
        if (a <= b) t = Math.min(b, Math.max(a, t));
        // can't have both: covering the screen wins (no empty edge), and the network may go a little past its margin
        else if (cover[0] <= cover[1]) t = Math.min(cover[1], Math.max(cover[0], t));
        return t;
      };
      const tx = mobile ? (L + R) / 2 - C0[0] * S : fitAxis(L, R, NET.x0, NET.x1, MAP_W, w);
      const ty = fitAxis(T, B, NET.y0, NET.y1, MAP_H, h);
      setFit({ S, w, h, mobile, ready: true, tx, ty });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] });
  // the timeline runs on remapped progress (each destination holds while centred);
  // softer spring = buttery glide even with a notchy mouse wheel
  const timeline = useTransform(scrollYProgress, PROGRESS_IN, PROGRESS_OUT);
  const p = useSpring(timeline, { stiffness: 140, damping: 32, mass: 0.35, restDelta: 0.0002 });

  // camera: map tilts up and settles during the intro, then glides toward each flight (pan + 12%), then back to the overview
  // intro: the map settles from 118% to 100%, then holds still
  const camScale = useTransform(p, (v: number) => 1 + 0.18 * (1 - ease(clamp01(v / INTRO))));
  const mapGlow = useTransform(p, [0, INTRO], [0.9, 1]);
  const hazeO = useTransform(p, [0, INTRO * 0.9], [1, 0]);
  // phones can't show all of Asia at a readable size, so there (only) the map glides to each flight
  const followX = useTransform(p, (v: number) => {
    if (!fit.mobile) return 0;
    const lo = (fit.w - MAP_W * fit.S - fit.tx) / fit.S, hi = -fit.tx / fit.S;
    const at = (i: number) => Math.min(hi, Math.max(lo, C0[0] - (P[i]![0] * 0.8 + FOCUS[i]![0] * 0.2)));   // keep the destination itself in view
    const mid = Math.min(hi, Math.max(lo, C0[0] - O[0] - 40));   // take-off: keep Delhi near the middle
    const keys = [FLY1, ...STOPS.map((_, i) => segStart(i) + SEG * 0.3), OUTRO + 0.02, OUTRO + 0.07];
    const vals = [mid, ...STOPS.map((_, i) => at(i)), at(N - 1), mid];
    if (v <= keys[0]!) return mid;
    for (let k = 1; k < keys.length; k++) if (v <= keys[k]!) return vals[k - 1]! + (vals[k]! - vals[k - 1]!) * ease((v - keys[k - 1]!) / (keys[k]! - keys[k - 1]!));
    return mid;
  });
  const introO = useTransform(p, [0, INTRO * 0.2, INTRO * 0.8], [1, 1, 0]);
  const introY = useTransform(p, [0, INTRO * 0.8], [0, -60]);
  const introS = useTransform(p, [0, INTRO * 0.8], [1, 0.96]);
  const outroO = useTransform(p, [OUTRO + 0.03, OUTRO + 0.08], [0, 1]);
  const outroY = useTransform(p, [OUTRO + 0.03, OUTRO + 0.08], [24, 0]);
  const outroPE = useTransform(outroO, (o: number) => (o > 0.6 ? 'auto' : 'none'));
  const railO = useTransform(p, [TOUR - 0.03, TOUR, OUTRO + 0.01, OUTRO + 0.04], [0, 1, 1, 0]);
  const fill = useTransform(p, [TOUR, OUTRO], [0, 1]);

  // the stage is pinned between the section's start and end, the only time "Skip to deals" shows
  const [pinned, setPinned] = useState(false);
  useMotionValueEvent(scrollYProgress, 'change', (v: number) => {
    const on = v > 0 && v < 1;
    setPinned((was) => (was === on ? was : on));
  });

  useMotionValueEvent(p, 'change', (v: number) => {
    const i = v < TOUR || v >= OUTRO + 0.01 ? -1 : Math.min(N - 1, Math.floor((v - TOUR) / SEG));
    setActive((a) => (a === i ? a : i));
  });

  const jumpTo = (i: number) => {
    const el = section.current;
    if (!el) return;
    const total = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + total * stopFrac(i), behavior: 'smooth' });
  };

  if (reduce) return <StaticJourney offersHref={offersHref} />;
  const inv = 1 / fit.S;
  // zoom out from the centre of the screen, so the map settles evenly on every side
  const originPx = `${(fit.w / 2 - fit.tx) / fit.S}px ${(fit.h / 2 - fit.ty) / fit.S}px`;

  return (
    <section ref={section} className="aj" style={{ height: `${SCROLL_VH + 100}vh` }} aria-label="Fly through Asia with AsiaTripKart">
      <div ref={stage} className="aj__stage">
        {/* One world layer: map + routes + pins, framed once, drifting as a single GPU transform */}
        <div className="aj__world" style={{ transform: `translate3d(${fit.tx}px, ${fit.ty}px, 0) scale(${fit.S})`, visibility: fit.ready ? 'visible' : 'hidden' }} aria-hidden="true">
          <motion.div className="aj__drift" style={{ x: followX, scale: camScale, transformOrigin: originPx }}>
            <motion.div className="aj__map" style={{ opacity: mapGlow }}>
              <picture>
                {near && <source media="(prefers-color-scheme: dark)" srcSet={NIGHT_MAP} />}
                <img src={near ? DAY_MAP : undefined} width={MAP_W} height={MAP_H} alt="" draggable={false} decoding="async" loading="lazy" fetchPriority="low" />
              </picture>
            </motion.div>
            <div className="aj__tint" style={{ width: MAP_W, height: MAP_H }} aria-hidden="true" />
            <div className="aj__mapfade" style={{ width: MAP_W, height: MAP_H }} aria-hidden="true" />
            {STOPS.map((_, i) => <Glow key={i} i={i} p={p} />)}
            <svg className="aj__routes" width={MAP_W} height={MAP_H} viewBox={`0 0 ${MAP_W} ${MAP_H}`}>
              <g className="aj-twinkle">
                {TWINKLE.map(([x, y], k) => <circle key={k} cx={x} cy={y} r={2.6 * inv} style={{ animationDelay: `${(k * 0.73) % 4}s` }} />)}
              </g>
              {STOPS.map((_, i) => <Route key={i} i={i} p={p} inv={inv} />)}
              {STOPS.map((_, i) => <Pin key={i} i={i} p={p} inv={inv} />)}
              <g transform={`translate(${O[0]} ${O[1]}) scale(${inv})`}>
                <circle r="14" className="aj-home-ring" />
                <circle r="14" className="aj-home-ring is-2" />
                <circle r="6" className="aj-home" />
                <text className="aj-home-label" y="26" textAnchor="middle">{ORIGIN.name}</text>
              </g>
            </svg>
            {STOPS.map((s, i) => <PhotoPin key={s.id} i={i} stop={s} p={p} inv={inv} />)}
          </motion.div>
        </div>
        <Spotlight p={p} follow={followX} fitRef={fitRef} />
        <div className="aj__vignette" aria-hidden="true" />
        {/* opening: a dark scrim behind the intro text that clears as you scroll in */}
        <motion.div className="aj__haze" style={{ opacity: hazeO }} aria-hidden="true" />

        {/* side card lives in stage space (not the centred wrap) */}
        {!fit.mobile && fit.ready && (
          <>
            <div className="aj__side" style={{ top: cardTop(fit.h) }}>
              {STOPS.map((s, i) => <SideCard key={s.id} i={i} stop={s} p={p} />)}
            </div>
          </>
        )}

        <div className="aj__wrap">
          <div className="aj__intro-wrap">
            <motion.header className="aj__intro" style={{ opacity: introO, y: introY, scale: introS }}>
              <p className="aj__kicker">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" /></svg>
                Departing {ORIGIN.name} · DEL
              </p>
              <h2 className="aj__head">Where will Asia <span>take you next?</span></h2>
              <p className="aj__sub">Scroll to send six flights across Asia, then explore each escape: what to see, flight time, visa and the best months to go.</p>
              <div className="aj__facts">
                <span className="aj__faces" aria-hidden="true">
                  {STOPS.slice(0, 4).map((s) => <span key={s.id}><Image src={s.image} alt="" fill sizes="36px" /></span>)}
                </span>
                <span className="aj__fact"><b>{STOPS.slice(0, 3).map((s) => s.name).join(', ')}</b> +{N - 3} more</span>
                <span className="aj__fact-sep" aria-hidden="true" />
                <span className="aj__fact">Trips from <b>₹{fmtINR(Math.min(...STOPS.map((s) => s.priceFrom)))}</b></span>
              </div>
              <span className="aj__scroll" aria-hidden="true"><i />Scroll to take off</span>
            </motion.header>
          </div>

          <div className="aj__bars">
            {STOPS.map((s, i) => <InfoBar key={s.id} i={i} stop={s} p={p} mobile={fit.mobile} />)}
          </div>

          <motion.nav className="aj__rail" style={{ opacity: railO }} aria-label="Jump to a destination">
            <span className="aj__rail-line"><motion.span style={{ scaleY: fill }} /></span>
            {STOPS.map((s, i) => (
              <button key={s.id} type="button" className={`aj__rail-item${i === active ? ' is-active' : ''}${i < active ? ' is-done' : ''}`} onClick={() => jumpTo(i)}>
                <span className="aj__rail-dot" />
                <span className="aj__rail-name">{s.name}</span>
              </button>
            ))}
          </motion.nav>

          <motion.div className="aj__outro" style={{ opacity: outroO, y: outroY, pointerEvents: outroPE }}>
            <p className="aj__eyebrow">{month ? `Best to visit in ${MONTH_NAMES[month - 1]}` : 'Best to visit now'}</p>
            <h2 className="aj__title">{N} journeys. <em>One booking.</em></h2>
            <ul className="aj__now">
              {STOPS.map((s) => {
                const good = month != null && s.bestMonths.includes(month);
                return (
                  <li key={s.id}>
                    <Link href={s.href} className={`aj__now-item${good ? ' is-good' : ''}`}>
                      <span className="aj__now-dot" aria-hidden="true" />
                      <b>{s.name}</b>
                      <small>{good ? 'Great now' : `Best ${MONTH_NAMES[s.bestMonths[0]! - 1]!.slice(0, 3)}`} · ₹{fmtINR(s.priceFrom)}</small>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <a href={offersHref} className="aj__cta" onClick={() => track('asia_journey_offers')}>
              See this week’s offers
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" /></svg>
            </a>
            <p className="aj__note">Visa details are for Indian passport holders and can change. We confirm them when you book.</p>
          </motion.div>
        </div>

        <a href={skipHref} className={`aj__skip${pinned ? ' is-on' : ''}`}>Skip to deals ↓</a>
      </div>
    </section>
  );
}

/** Visitors who switch off motion: same info, no scroll animation. */
function StaticJourney({ offersHref }: { offersHref: string }) {
  return (
    <section className="aj aj--static" aria-label="Fly through Asia with AsiaTripKart">
      <div className="aj__static">
        <p className="aj__eyebrow">Fly through Asia</p>
        <h2 className="aj__title">Where will Asia <em>take you next?</em></h2>
        <div className="aj__static-map">
          <svg viewBox={`${NET.x0} ${NET.y0} ${NET.x1 - NET.x0} ${NET.y1 - NET.y0}`} aria-hidden="true">
            <image href={NIGHT_MAP} width={MAP_W} height={MAP_H} />
            {STOPS.map((s, i) => (
              <g key={s.id}>
                <path d={ARC[i]} className="aj-arc" />
                <circle cx={P[i]![0]} cy={P[i]![1]} r="5" className="aj-pin" />
                <text x={P[i]![0]} y={P[i]![1] - 12} textAnchor="middle" className="aj-pin-label">{s.name}</text>
              </g>
            ))}
            <circle cx={O[0]} cy={O[1]} r="6" className="aj-home" />
          </svg>
        </div>
        <div className="aj__static-grid">
          {STOPS.map((s) => (
            <Link key={s.id} href={s.href} className="aj__static-card">
              <b>{s.name}</b>
              <span>{s.flight} · {s.visa} · from ₹{fmtINR(s.priceFrom)}</span>
            </Link>
          ))}
        </div>
        <a href={offersHref} className="aj__cta" onClick={() => track('asia_journey_offers')}>See this week’s offers</a>
      </div>
    </section>
  );
}
