'use client';

import Image from 'next/image';
import Link from 'next/link';
import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight, ChevronLeft, ChevronRight, CreditCard, Globe, Headset, IdCard, type LucideIcon,
} from 'lucide-react';
import { TRENDING, TRENDING_INCLUDED, TRENDING_TABS, trendingHref, type TrendingDestination } from '@/data/trending';
import { formatINR, WHATSAPP_HREF } from '@/lib/content';
import { BrandPlane } from '@/components/BrandPlane';
import { TrendingBackdrop } from './TrendingBackdrop';
import { nameFont } from './trending-name-fonts';
import { playfairItalic } from './trending-fonts';
import './trending-destinations.css';

type TabId = (typeof TRENDING_TABS)[number]['id'];

// Only claims the site already makes elsewhere (lib/content.ts valueProps, data/deals.ts, data/offers.ts).
const TRUST: Array<{ icon: LucideIcon; title: string; sub: string }> = [
  // TODO: add back once the tour-operator registration is real (heroTrust.iataNumber is still a placeholder):
  // { icon: ShieldCheck, title: 'Registered Tour Operator', sub: 'Trusted & Certified' },
  { icon: IdCard, title: 'Visa Assistance', sub: 'End-to-End Support' },
  { icon: Headset, title: '24×7 Travel Support', sub: 'Always Here for You' },
  { icon: CreditCard, title: 'No-Cost EMI', sub: 'Travel Now, Pay Later' },
  // TODO: add back once family & group discounts are an actual offer:
  // { icon: Users, title: 'Family & Group Discounts', sub: 'Travel Together, Save More' },
];

function listFor(tab: TabId): TrendingDestination[] {
  if (tab === 'trending') {
    return TRENDING.filter((d) => d.trendingRank !== undefined).sort((a, b) => a.trendingRank! - b.trendingRank!);
  }
  return TRENDING.filter((d) => d.region === tab);
}

/** What every package includes, as words for the line under the tabs: "hotels, sightseeing & transfers". */
const included = ((l: string[]) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} & ${l.at(-1)}` : (l[0] ?? '')))(
  TRENDING_INCLUDED.map((s) => s.toLowerCase()),
);

/* 3 · Trending destinations */
export function TrendingDestinations() {
  const [tab, setTab] = useState<TabId>('trending');
  const [row, setRow] = useState<HTMLUListElement | null>(null);
  const reduce = useReducedMotion();
  const list = listFor(tab);

  // Phones: the tabs are one sideways-scrolling row; keep the active tab fully in view (16px from the row's edges).
  const tabsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = tabsRef.current;
    const on = el?.querySelector<HTMLElement>('.td-tab.is-on');
    if (!el || !on || el.scrollWidth <= el.clientWidth) return;
    const r = el.getBoundingClientRect(), c = on.getBoundingClientRect();
    const dx = c.left < r.left + 16 ? c.left - r.left - 16 : c.right > r.right - 16 ? c.right - r.right + 16 : 0;
    if (dx) el.scrollBy({ left: dx, behavior: reduce ? 'auto' : 'smooth' });
  }, [tab, reduce]);

  // Scrolling never re-renders React: the arrows and the grab-cursor class are switched on the DOM directly, once per
  // frame and only when the start/end state changes; card width and the furthest scroll position are cached (re-read
  // on resize), so the scroll path reads only scrollLeft.
  const prevBtn = useRef<HTMLButtonElement>(null);
  const nextBtn = useRef<HTMLButtonElement>(null);
  const metrics = useRef({ step: 0, max: 0 });
  const edges = useRef<{ start: boolean; end: boolean } | null>(null);
  const target = useRef<number | null>(null); // card an arrow scroll is heading to (queues fast clicks)

  const readMetrics = useCallback(() => {
    if (!row) return;
    const card = row.querySelector('li');
    const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
    metrics.current = { step: (card?.offsetWidth ?? row.clientWidth) + gap, max: row.scrollWidth - row.clientWidth };
  }, [row]);

  const applyEdges = useCallback(
    (force = false, at?: number) => {
      if (!row) return;
      const x = at ?? row.scrollLeft, { max } = metrics.current;
      const next = { start: x <= 4, end: x >= max - 4 };
      if (!force && edges.current?.start === next.start && edges.current?.end === next.end) return;
      edges.current = next;
      for (const [btn, hide] of [[prevBtn.current, next.start], [nextBtn.current, next.end]] as const) {
        if (!btn) continue;
        btn.classList.toggle('invisible', hide);
        btn.classList.toggle('opacity-0', hide);
        btn.disabled = hide;
      }
      row.classList.toggle('can-drag', !(next.start && next.end));
    },
    [row],
  );

  useEffect(() => {
    if (!row) return;
    readMetrics();
    applyEdges(true);
    let raf = 0;
    let idle = 0;
    let x = 0; // scrollLeft, read in the scroll event before any class change, so the frame never forces a reflow
    const onScroll = () => {
      x = row.scrollLeft;
      if (!raf) {
        raf = requestAnimationFrame(() => {
          raf = 0;
          applyEdges(false, x);
        });
      }
      if (!row.classList.contains('is-scrolling')) row.classList.add('is-scrolling');
      window.clearTimeout(idle);
      idle = window.setTimeout(() => {
        row.classList.remove('is-scrolling');
        target.current = null;
      }, 150);
    };
    row.addEventListener('scroll', onScroll, { passive: true });
    const ro = new ResizeObserver(() => {
      readMetrics();
      applyEdges(true);
    });
    ro.observe(row);
    return () => {
      row.removeEventListener('scroll', onScroll);
      ro.disconnect();
      cancelAnimationFrame(raf);
      window.clearTimeout(idle);
    };
  }, [row, readMetrics, applyEdges]);

  /**
   * Arrows: one full view (as many cards as are in view: 4 on desktop) from the card already being headed to, so fast
   * double clicks never stop between cards. The last press forward stops at the end of the list.
   */
  const step = (dir: 1 | -1) => {
    if (!row) return;
    readMetrics();
    const { step: size, max } = metrics.current;
    if (!size) return;
    const cs = getComputedStyle(row);
    const inner = row.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
    const perView = Math.max(1, Math.round((inner + (parseFloat(cs.columnGap) || 0)) / size));
    const base = target.current ?? Math.round(row.scrollLeft / size);
    const next = Math.max(0, Math.min(Math.ceil(max / size), base + dir * perView));
    target.current = next;
    row.scrollTo({ left: Math.min(max, next * size), behavior: reduce ? 'auto' : 'smooth' });
  };

  // Mouse drag: grab the row with the cursor and swipe it (touch keeps the browser's own swipe). While dragging, snap is
  // switched off inline; on release the row settles on a card, moving on to the next one in the drag direction once it
  // is dragged past 20% of a card. A drag never opens the card it started on.
  const drag = useRef<{ x: number; left: number; id: number; moved: boolean } | null>(null);
  const dragged = useRef(false);
  const onRowPointerDown = (e: React.PointerEvent<HTMLUListElement>) => {
    dragged.current = false;
    if (e.pointerType !== 'mouse' || e.button !== 0 || !row || row.scrollWidth <= row.clientWidth) return;
    drag.current = { x: e.clientX, left: row.scrollLeft, id: e.pointerId, moved: false };
  };
  const onRowPointerMove = (e: React.PointerEvent<HTMLUListElement>) => {
    const d = drag.current;
    if (!d || !row) return;
    const dx = e.clientX - d.x;
    if (!d.moved) {
      if (Math.abs(dx) < 6) return;
      d.moved = true;
      row.setPointerCapture(d.id);
      Object.assign(row.style, { scrollSnapType: 'none', cursor: 'grabbing', userSelect: 'none' });
      window.getSelection()?.removeAllRanges();
    }
    row.scrollLeft = d.left - dx;
  };
  const onRowPointerEnd = () => {
    const d = drag.current;
    drag.current = null;
    if (!d?.moved || !row) return;
    dragged.current = true; // swallow the click that follows this release
    if (row.hasPointerCapture(d.id)) row.releasePointerCapture(d.id);
    const card = row.querySelector('li');
    const stepPx = (card?.offsetWidth ?? row.clientWidth) + (parseFloat(getComputedStyle(row).columnGap) || 0);
    const pos = row.scrollLeft / stepPx;
    const index = row.scrollLeft > d.left ? Math.ceil(pos - 0.2) : Math.floor(pos + 0.2);
    const left = Math.min(row.scrollWidth - row.clientWidth, Math.max(0, index * stepPx));
    Object.assign(row.style, { scrollSnapType: '', cursor: '', userSelect: '' });
    target.current = null;
    row.scrollTo({ left, behavior: reduce ? 'auto' : 'smooth' });
  };
  const onRowClickCapture = (e: React.MouseEvent<HTMLUListElement>) => {
    if (!dragged.current) return;
    dragged.current = false;
    e.preventDefault();
    e.stopPropagation();
  };

  // Keyboard browsing: while the cards are on screen, the Left/Right arrow keys move an orange ring card by card
  // (scrolling the row to keep it in view) and Enter opens the ringed card. Nothing is ringed until the visitor presses
  // an arrow key (the first press rings the first card in view) or points at a card with the mouse (that card is
  // ringed, and the keys carry on from it). The ring goes when the mouse leaves the row, the section scrolls away or
  // the tab changes.
  const stage = useRef<HTMLDivElement>(null);
  const [keyOn, setKeyOn] = useState<number | null>(null);
  const inView = useRef(false);
  const byKeys = useRef(false); // last ring move came from the keyboard (only those scroll the row)
  const countRef = useRef(list.length);
  countRef.current = list.length;

  useEffect(() => {
    const el = stage.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([e]) => {
        const now = !!e && e.isIntersecting && e.intersectionRatio >= 0.6;
        if (now === inView.current) return;
        inView.current = now;
        if (!now) setKeyOn(null);
      },
      { threshold: [0, 0.6] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    setKeyOn(null);
  }, [tab]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!inView.current || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (e.key === 'Enter') {
        // Only when nothing else is focused, so Enter on a button or link keeps its own meaning.
        if (t && t !== document.body) return;
        const link = row?.querySelector<HTMLAnchorElement>('.td-card.is-key-on');
        if (link) { e.preventDefault(); link.click(); }
        return;
      }
      const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!dir) return;
      e.preventDefault();
      // First press: ring the first card in view (without moving); after that, one card per press.
      const firstInView = () => {
        if (!row) return 0;
        const left = row.getBoundingClientRect().left;
        const i = [...row.children].findIndex((li) => li.getBoundingClientRect().right > left + 8);
        return Math.max(0, i);
      };
      byKeys.current = true;
      setKeyOn((k) => (k === null ? firstInView() : Math.max(0, Math.min(countRef.current - 1, k + dir))));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [row]);

  // Keep the ringed card fully in view inside the row.
  useEffect(() => {
    if (keyOn === null || !row || !byKeys.current) return; // only key presses scroll the row
    const li = row.children[keyOn] as HTMLElement | undefined;
    if (!li) return;
    const r = row.getBoundingClientRect(), c = li.getBoundingClientRect();
    const cs = getComputedStyle(row);
    const padL = parseFloat(cs.paddingLeft) || 0, padR = parseFloat(cs.paddingRight) || 0;
    let dx = 0;
    if (c.left < r.left + padL) dx = c.left - r.left - padL;
    else if (c.right > r.right - padR) dx = c.right - r.right + padR;
    if (Math.abs(dx) > 1) {
      target.current = null;
      row.scrollBy({ left: dx, behavior: reduce ? 'auto' : 'smooth' });
    }
  }, [keyOn, row, reduce]);

  const arrow = 'td-arrow absolute top-1/2 z-[2] hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-pill bg-surface text-ink-900 shadow-card transition-[opacity,visibility,box-shadow] duration-200 hover:shadow-card-hover md:grid';

  return (
    <section aria-labelledby="td-title" className="td relative overflow-x-clip [font-family:var(--aj-sans),var(--font-body)]">
      <TrendingBackdrop />

      <div className="container-av relative z-[1]">
        {/* Header + tabs share one isolated layer (.td-top); the Asia map sits behind them at z -1. */}
        <div className="td-top">
          {/* Whole map at its real 1200:860 shape, centred behind the header. No names on it, only small destination dots. */}
          <div className="td-map" aria-hidden>
            <Image src="/maps/asia-watermark.svg" alt="" width={1200} height={860} unoptimized />
          </div>

          <TrendingHeader />

          <div ref={tabsRef} role="group" aria-label="Filter destinations by region" className="td-tabs no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-1 md:mx-0 md:flex-wrap md:justify-center md:overflow-visible md:px-0">
            {TRENDING_TABS.map((t) => {
              const on = t.id === tab;
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setTab(t.id)}
                  className={`td-tab ${on ? 'is-on' : ''}`}
                >
                  {on ? <i aria-hidden className="td-tab-dot" /> : <Globe aria-hidden className="h-[15px] w-[15px]" strokeWidth={1.8} />}
                  {t.label}
                </button>
              );
            })}
          </div>

          {/* One small line under the tabs: the week's most-booked note and what every package includes. */}
          <p className="td-line">
            Asia&rsquo;s most-booked holidays this week
            {included && (
              <>
                {' · '}
                <span className="td-line-incl">{included}</span> included
              </>
            )}
          </p>
        </div>

        <div ref={stage} className="td-stage relative">
          <button type="button" aria-label="Previous destinations" ref={prevBtn} disabled onClick={() => step(-1)} className={`${arrow} invisible opacity-0 left-1 lg:-left-5`}>
            <ChevronLeft aria-hidden className="h-5 w-5" />
          </button>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={tab}
              initial={reduce ? { opacity: 0 } : { opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, x: -24 }}
              transition={{ duration: reduce ? 0.12 : 0.28, ease: [0.2, 0, 0, 1] }}
            >
              <ul
                ref={setRow}
                className="td-row no-scrollbar"
                aria-label={`${TRENDING_TABS.find((t) => t.id === tab)!.label} destinations`}
                onPointerDown={onRowPointerDown}
                onPointerMove={onRowPointerMove}
                onPointerUp={onRowPointerEnd}
                onPointerCancel={onRowPointerEnd}
                onClickCapture={onRowClickCapture}
                onDragStart={(e) => e.preventDefault()}
                onMouseLeave={() => setKeyOn(null)}
              >
                {list.map((d, i) => (
                  <Card key={d.slug} d={d} rank={i + 1} keyOn={i === keyOn} onPoint={() => { byKeys.current = false; setKeyOn(i); }} />
                ))}
              </ul>
            </motion.div>
          </AnimatePresence>

          <button type="button" aria-label="Next destinations" ref={nextBtn} onClick={() => step(1)} className={`${arrow} right-1 lg:-right-5`}>
            <ChevronRight aria-hidden className="h-5 w-5" />
          </button>
        </div>

        <ul className="td-trust mt-4 md:mt-6" aria-label="Why book with us">
          {TRUST.map(({ icon: I, title, sub }) => (
            <li key={title} className="flex items-center gap-3 bg-surface px-4 py-4 lg:justify-center lg:px-6 lg:py-5">
              <I aria-hidden className="h-7 w-7 shrink-0 text-primary-800 lg:h-8 lg:w-8" strokeWidth={1.4} />
              <span className="min-w-0">
                <span className="block text-[13.5px] font-semibold leading-snug text-ink-900">{title}</span>
                <span className="block text-[12px] leading-snug text-ink-500">{sub}</span>
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-7 flex flex-col items-stretch gap-3 md:mt-8 md:flex-row md:items-center md:justify-center">
          <Link
            href="/tour-packages"
            className="inline-flex items-center justify-center gap-2 rounded-pill bg-primary-800 px-7 py-3.5 text-[14.5px] font-semibold text-white shadow-card transition-colors duration-200 hover:bg-primary"
          >
            Browse all holiday packages <ArrowRight aria-hidden className="h-4 w-4" />
          </Link>
          <a
            href={WHATSAPP_HREF}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-pill border border-primary-800 bg-surface px-7 py-3.5 text-[14.5px] font-semibold text-primary-800 transition-colors duration-200 hover:bg-primary-50"
          >
            <Headset aria-hidden className="h-[18px] w-[18px]" /> Talk to a travel expert
          </a>
        </div>
      </div>
    </section>
  );
}

/* ---------- Header intro: swoosh draws in, then the logo plane flies up the dashed trail, once per page load ---------- */

const DRAW_MS = 700; // swoosh draw-in (CSS, td-draw)
const FLY_MS = 900;
const FLY_DELAY = DRAW_MS - 150; // take off just before the swoosh finishes

// In memory only: a refresh starts a fresh module, so the intro plays again; re-renders and re-mounts on the same
// page (slider, tabs) never replay it. Leaving the homepage resets it (see the effect's cleanup).
let planeHasPlayed = false;

// An earlier version remembered the intro in sessionStorage; clear that once so those visitors see it again.
if (typeof window !== 'undefined') {
  try {
    sessionStorage.removeItem('atk_plane_played');
  } catch {}
}

/**
 * The plane's flight as one Web Animation: points sampled every 5% along the dashed trail (the same curve the
 * visitor sees), linear between them, with one cubic-bezier over the whole flight, so it never stalls mid-way. The
 * path is measured in px at take-off, so it fits whatever size the heading is. The nose follows the curve and turns
 * to its resting tilt as it lands; the last frame is exactly the resting position (transform: none).
 */
function flyPlane(fly: HTMLElement, trail: SVGPathElement, head: HTMLElement) {
  const ctm = trail.getScreenCTM();
  if (!ctm || typeof fly.animate !== 'function') return null;
  const len = trail.getTotalLength();
  const toScreen = (l: number) => {
    const p = trail.getPointAtLength(l);
    return new DOMPoint(p.x, p.y).matrixTransform(ctm);
  };
  const rest = fly.getBoundingClientRect();
  const cx = rest.left + rest.width / 2;
  const cy = rest.top + rest.height / 2;
  const end = toScreen(len);
  const endAngle = Math.atan2(end.y - toScreen(len * 0.97).y, end.x - toScreen(len * 0.97).x);
  const frames: Keyframe[] = [];
  for (let i = 0; i <= 20; i++) {
    const s = i / 20;
    const p = toScreen(len * s);
    const q = toScreen(Math.min(len, len * s + len * 0.03));
    const back = i === 20 ? toScreen(len * 0.97) : p;
    const ang = Math.atan2((i === 20 ? end : q).y - back.y, (i === 20 ? end : q).x - back.x);
    // Slide the trail so its end meets the plane's resting centre, a little more with every step.
    const dx = p.x - cx + (cx - end.x) * s;
    const dy = p.y - cy + (cy - end.y) * s;
    const turn = ((ang - endAngle) * 180) / Math.PI;
    frames.push(
      i === 20
        ? { transform: 'none' }
        : { transform: `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) rotate(${turn.toFixed(2)}deg) scale(${(0.6 + 0.4 * s).toFixed(3)})` },
    );
  }
  fly.style.willChange = 'transform, opacity';
  const timing = { duration: FLY_MS, delay: FLY_DELAY, fill: 'both' as const };
  const move = fly.animate(frames, { ...timing, easing: 'cubic-bezier(.22,.61,.36,1)' });
  const fade = fly.animate([{ opacity: 0 }, { opacity: 1, offset: 0.25 }, { opacity: 1 }], { ...timing, easing: 'linear' });
  move.onfinish = () => {
    head.classList.add('is-flown'); // CSS now holds the plane visible at rest
    move.cancel();
    fade.cancel();
    fly.style.willChange = '';
  };
  return () => {
    move.cancel();
    fade.cancel();
    fly.style.willChange = '';
  };
}

/** Kicker, heading, subheading. No props, so the section's tab and slider state never re-render it. */
const TrendingHeader = memo(function TrendingHeader() {
  const headRef = useRef<HTMLElement>(null);
  const flyRef = useRef<HTMLSpanElement>(null);
  const trailRef = useRef<SVGPathElement>(null);

  // The server HTML is the finished state. JS "arms" it (swoosh undrawn, plane hidden) and plays it the first time the
  // header is 40% in view after each page load, right away if it is already in view, once fonts are ready so the
  // swoosh and flight are measured on the final text. Reduced motion or no IntersectionObserver: nothing is armed.
  useEffect(() => {
    const head = headRef.current;
    const fly = flyRef.current;
    const trail = trailRef.current;
    if (!head || !fly || !trail || planeHasPlayed || typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const path = window.location.pathname;
    head.classList.add('is-armed');
    let stop: (() => void) | null = null;
    let cancelled = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting || planeHasPlayed) return;
        io.disconnect();
        planeHasPlayed = true;
        head.classList.add('is-in');
        stop = flyPlane(fly, trail, head);
        if (!stop) head.classList.add('is-flown');
      },
      { threshold: 0.4 },
    );
    const fontsReady = document.fonts?.ready ?? Promise.resolve();
    fontsReady.then(() => {
      if (!cancelled) io.observe(head);
    });
    return () => {
      cancelled = true;
      io.disconnect();
      stop?.();
      // Unmounted before or during the flight (or React's dev double-run): leave the finished state behind.
      head.classList.remove('is-armed', 'is-in', 'is-flown');
      // Navigated away from this page (client-side): play again when the visitor comes back.
      if (window.location.pathname !== path) planeHasPlayed = false;
    };
  }, []);

  // The idle float pauses while the tab is hidden.
  useEffect(() => {
    const head = headRef.current;
    if (!head) return;
    const onVis = () => head.classList.toggle('is-paused', document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  return (
    <header ref={headRef} className={`td-head text-center ${playfairItalic.variable}`}>
      <p className="td-kick">This week&rsquo;s top picks</p>
      <h2 id="td-title" className="td-title">
        Where travellers are{' '}
        <em>
          heading
          <svg className="td-swoosh" viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden focusable="false">
            <path pathLength={1} d="M2 14 C 50 4, 120 2, 198 9" strokeWidth="5" />
            <path pathLength={1} d="M30 18 C 80 11, 140 10, 190 14" strokeWidth="2" opacity=".6" />
          </svg>
          {/* Dashed flight path from the swoosh's end up to the plane; the plane's flight follows this same curve. */}
          <svg className="td-trail" viewBox="0 0 40 80" preserveAspectRatio="none" aria-hidden focusable="false">
            <path ref={trailRef} d="M2 78 C 14 70, 24 52, 34 24" vectorEffect="non-scaling-stroke" />
          </svg>
          <span ref={flyRef} className="td-jet" aria-hidden>
            <span className="td-jet-float">
              <BrandPlane className="td-jet-svg" />
            </span>
          </span>
        </em>
      </h2>
    </header>
  );
});

/** Names longer than this many letters are scaled down so they always fit the card width. */
const NAME_FIT_CHARS = 9;

/** The destination name, in lettering matched to its landmark (data/trending.ts nameStyle), as real text. */
function CardName({ d }: { d: TrendingDestination }) {
  // The photo already shows the name in its own lettering: keep the heading for screen readers and search only.
  if (d.titleInImage) return <h3 className="sr-only">{d.name}</h3>;
  const ns = d.nameStyle;
  if (!ns) return <h3 className="td-name">{d.name}</h3>;
  const font = nameFont(ns.font);
  const scale = (ns.size ?? 1) * Math.min(1, NAME_FIT_CHARS / d.name.length);
  const style = {
    fontFamily: font.fontFamily,
    color: ns.color,
    fontWeight: ns.weight ?? 400,
    letterSpacing: ns.letterSpacing,
    textTransform: ns.uppercase ? 'uppercase' : undefined,
    '--td-name-scale': scale.toFixed(3),
  } as React.CSSProperties;
  return (
    <h3 className={`td-name is-styled ${ns.shadow === 'glow' ? 'is-glow' : ''} ${font.className}`} style={style}>
      {d.name}
    </h3>
  );
}

function Card({ d, rank, keyOn, onPoint }: { d: TrendingDestination; rank: number; keyOn: boolean; onPoint: () => void }) {
  const price = formatINR(d.priceFrom);
  return (
    // Mouse only (touch taps also fire mouseenter, which would leave a ring behind on phones).
    <li className="td-item" onPointerEnter={(e) => { if (e.pointerType === 'mouse') onPoint(); }}>
      <Link
        href={trendingHref(d)}
        aria-label={`${d.name} trips from ${price} per person`}
        className={`td-card group ${d.titleInImage ? 'is-poster' : ''} ${keyOn ? 'is-key-on' : ''}`}
      >
        <div className="td-photo">
          {/* Card widths: a quarter of the container from 1200px (316px at most), a third of the row from 760px, ~70% of
              the screen on phones. The first five load eagerly, the rest lazily. Hover zoom: .td-img in the CSS (mouse only). */}
          <Image
            src={d.image}
            alt={d.alt}
            fill
            quality={90}
            sizes="(min-width:1400px) 316px, (min-width:1200px) calc((100vw - 136px) / 4), (min-width:760px) 31vw, 72vw"
            loading={rank <= 5 ? 'eager' : 'lazy'}
            decoding="async"
            className="td-img object-cover"
          />
          <span className="td-shade" />
          <div className="td-body">
            <CardName d={d} />
          </div>
          {/* Badge, nights and inclusions stay in data/trending.ts for other pages; the card shows only the price. */}
          <span className="td-price">
            <span className="td-price-amt">from <b>{price}</b> / person</span>
            <span className="td-price-cta" aria-hidden>View trips →</span>
          </span>
        </div>
      </Link>
    </li>
  );
}
