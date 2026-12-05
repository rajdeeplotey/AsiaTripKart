'use client';

import Image from '@/components/ui/Image';
import { ArrowRight, Check, IndianRupee } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useDest } from '../DestinationContext';
import { useEdgeFades } from './EdgeFades';
import s from './build.module.css';

const STEPS = ['Pick cities', 'Choose nights & hotels', 'Get your price'];
// Flight path across the card (viewBox 1000 × 420), and the same curve's points for placing the aeroplane on it.
const FLIGHT = 'M -30 360 C 220 140, 560 400, 1030 70';
const CURVE = [[-30, 360], [220, 140], [560, 400], [1030, 70]] as const;
const bez = (t: number, k: 0 | 1) => { const u = 1 - t; const [a, b, c, d] = CURVE; return u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]; };
const bezD = (t: number, k: 0 | 1) => { const u = 1 - t; const [a, b, c, d] = CURVE; return 3 * u * u * (b[k] - a[k]) + 6 * u * t * (c[k] - b[k]) + 3 * t * t * (d[k] - c[k]); };
// The standard aeroplane symbol (nose up), drawn with the page theme's colour (build.module.css .plane).
const PLANE = 'M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z';

/** Where the aeroplane sits on the dashed line, in the card's pixels, and its heading (degrees from nose-up). The line's
 *  SVG covers the card (preserveAspectRatio slice), so its scale and crop follow the card's size. The spot is the one
 *  nearest t 0.70 on the curve (heading about 79°, in the open band under the photo on Thailand's card) where the
 *  aeroplane, with a 6px margin, sits fully inside the card and clear of every piece of content (`content`: the
 *  text, steps, button, ticks, photo and chip, in card pixels). Where no such spot exists (on phones the line only crosses
 *  a narrow gap above the step pills; a short card with no trip beside it) there is no aeroplane, only the line: the
 *  owner's choice, so it never covers any content. */
function planeAt(w: number, h: number, size: number, content: DOMRect[]) {
  const sc = Math.max(w / 1000, h / 420);
  const ox = (w - 1000 * sc) / 2, oy = (h - 420 * sc) / 2;
  const half = size / 2 + 6;
  let best: { x: number; y: number; angle: number; d: number } | null = null;
  for (let i = 0; i <= 400; i++) {
    const t = i / 400;
    const x = ox + bez(t, 0) * sc, y = oy + bez(t, 1) * sc;
    if (x - half < 0 || x + half > w || y - half < 0 || y + half > h) continue;
    if (content.some((r) => r.left < x + half && r.right > x - half && r.top < y + half && r.bottom > y - half)) continue;
    const d = Math.abs(t - 0.7);
    if (!best || d < best.d) best = { x, y, angle: (Math.atan2(bezD(t, 1), bezD(t, 0)) * 180) / Math.PI + 90, d };
  }
  return best;
}

/**
 * Below 1024px (the full card is hidden there, build.module.css): a compact card, at most ~300px, with the label, the
 * title (20px), one line, the three steps as small chips in one row and one 44px button. No map, frame or photo: the one
 * decoration is the aeroplane, which flies across the top of the card on a gentle path every 7s while the card is on
 * screen, and stays still with "reduce motion".
 */
function BuildYourOwnCompact({ onOpen }: { onOpen: () => void }) {
  const ref = useRef<HTMLElement>(null);
  const steps = useRef<HTMLOListElement>(null);
  const [fly, setFly] = useState(false);
  const { config } = useDest();
  useEdgeFades(steps);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setFly(!!e?.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <section ref={ref} className={s.compact} data-fly={fly ? '' : undefined} aria-labelledby="byo-title-sm" onClick={onOpen}>
      <span className={s.cSky} aria-hidden>
        <span className={s.cFly}>
          <svg className={s.cPlane} viewBox="0 0 24 24"><path d={PLANE} fill="currentColor" /></svg>
        </span>
      </span>
      <p className={s.cKicker}>Tailor-made</p>
      <h3 id="byo-title-sm" className={s.cTitle}>{`Build your own ${config.name} trip in `}<em>10 minutes</em></h3>
      <p className={s.cSub}>We price your plan free, with no obligation.</p>
      <ol ref={steps} className={s.cSteps} aria-label="How it works">
        {STEPS.map((x, i) => (
          <li key={x}><span>{i + 1}</span>{x}</li>
        ))}
      </ol>
      <button type="button" className={s.cCta} onClick={(e) => { e.stopPropagation(); onOpen(); }}>
        Start building <ArrowRight aria-hidden size={18} />
      </button>
    </section>
  );
}

export function BuildYourOwnCard({ onOpen }: { onOpen: () => void }) {
  return (
    <>
      <BuildYourOwnFull onOpen={onOpen} />
      <BuildYourOwnCompact onOpen={onOpen} />
    </>
  );
}

function BuildYourOwnFull({ onOpen }: { onOpen: () => void }) {
  const ref = useRef<HTMLElement>(null);
  // 'shown' until JS runs (never invisible without it); 'wait' if still below the fold, then 'in' once it scrolls in.
  const [phase, setPhase] = useState<'shown' | 'wait' | 'in'>('shown');
  const [plane, setPlane] = useState<{ x: number; y: number; angle: number } | null>(null);
  const { config, map: MAP, img } = useDest();
  const photo = img(config.buildYourOwnImage);
  const hours = `${config.enquiryHours.from}–${config.enquiryHours.to} ${config.enquiryHours.tz}`;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Fade and rise once when it first scrolls into view (IntersectionObserver, no scroll listener).
    const io = new IntersectionObserver(([e]) => {
      if (!e) return;
      if (e.isIntersecting) { setPhase((p) => (p === 'wait' ? 'in' : p)); io.disconnect(); }
      else if (e.boundingClientRect.top > 0) setPhase((p) => (p === 'shown' ? 'wait' : p));
    }, { threshold: 0.2 });
    io.observe(el);
    // The aeroplane's spot follows the card's size and content (no scroll listener).
    const place = () => {
      const box = el.getBoundingClientRect();
      const pieces = [...el.querySelectorAll(`.${s.text} > *, .${s.steps} li, .${s.actions} button, .${s.ticks} li, .${s.archPhoto}, .${s.chip}`)]
        .map((n) => n.getBoundingClientRect()).filter((r) => r.width && r.height)
        .map((r) => new DOMRect(r.left - box.left, r.top - box.top, r.width, r.height));
      // the aeroplane's size (build.module.css .plane): 34px on phones, 44px from 641px
      const size = window.matchMedia('(max-width: 640px)').matches ? 34 : 44;
      setPlane(planeAt(el.offsetWidth, el.offsetHeight, size, pieces));
    };
    const ro = new ResizeObserver(place);
    ro.observe(el);
    return () => { io.disconnect(); ro.disconnect(); };
  }, []);

  return (
    <section ref={ref} className={`${s.card} ${phase === 'wait' ? s.wait : phase === 'in' ? s.in : ''}`} aria-labelledby="byo-title" onClick={onOpen}>
      <div className={s.deco} aria-hidden>
        <svg className={s.map} viewBox={`0 0 ${MAP.width} ${MAP.height}`}>
          <defs>
            <pattern id="byo-dots" width="7" height="7" patternUnits="userSpaceOnUse">
              <circle cx="3.5" cy="3.5" r="1.4" />
            </pattern>
          </defs>
          <path d={MAP.path} fill="url(#byo-dots)" />
          <path d={MAP.path} className={s.mapLine} />
        </svg>
        <svg className={s.flight} viewBox="0 0 1000 420" preserveAspectRatio="xMidYMid slice">
          <path id="byo-route" d={FLIGHT} className={s.route} />
        </svg>
        {plane && (
          <svg
            className={s.plane}
            viewBox="0 0 24 24"
            aria-hidden="true"
            style={{ left: plane.x, top: plane.y, transform: `translate(-50%, -50%) rotate(${plane.angle.toFixed(1)}deg)` }}
          >
            <path d={PLANE} fill="currentColor" />
          </svg>
        )}
      </div>
      <span className={s.frame} aria-hidden />

      <div className={s.text}>
        <p className={s.kicker}>Tailor-made</p>
        <h3 id="byo-title" className={s.title}>{`Build your own ${config.name} trip in `}<em>10 minutes</em></h3>
        <p className={s.sub}>Pick your cities, nights and hotel style; we’ll price it and send it to you, free and with no obligation.</p>
      </div>

      <ol className={s.steps} aria-label="How it works">
          {STEPS.map((x, i) => (
            <li key={x}><span>{i + 1}</span>{x}</li>
          ))}
      </ol>

      <div className={s.actions}>
        <button type="button" className={s.cta} onClick={(e) => { e.stopPropagation(); onOpen(); }}>
          <span className={s.pulse} aria-hidden />
          Start building <ArrowRight aria-hidden size={18} />
        </button>
        <ul className={s.ticks} aria-label="About your quote">
          <li><Check aria-hidden size={14} /> Free</li>
          <li><Check aria-hidden size={14} /> No obligation</li>
          <li><Check aria-hidden size={14} /> Reply within 1 hour ({hours})</li>
        </ul>
      </div>

      <div className={s.archWrap} aria-hidden>
        <div className={s.arch}>
          <div className={s.archPhoto}>
            <Image src={photo.src} alt="" fill sizes="(min-width: 1280px) 260px, (min-width: 641px) 280px, 70vw" placeholder={photo.blurDataURL ? 'blur' : 'empty'} blurDataURL={photo.blurDataURL} />
          </div>
        </div>
        <span className={s.chip}><IndianRupee size={14} /> Your trip, your price</span>
      </div>
    </section>
  );
}
