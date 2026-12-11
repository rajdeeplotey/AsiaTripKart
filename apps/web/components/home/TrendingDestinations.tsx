'use client';

import Image from '@/components/ui/Image';
import Link from 'next/link';
import { memo, useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, CreditCard, Headset, Stamp } from 'lucide-react';
import { TRENDING, TRENDING_INCLUDED, TRENDING_TABS, trendingHref, type TrendingDestination } from '@/data/trending';
import { formatINR, WHATSAPP_HREF } from '@/lib/content';
import { headingSans } from './trending-fonts';
import { BrandPlane } from '@/components/BrandPlane';
import { ownsArrowKeys } from '@/lib/carousel-keys';
import { nameFont } from './trending-name-fonts';
import './trending-destinations.css';

type TabId = (typeof TRENDING_TABS)[number]['id'];

// Only claims the site already makes elsewhere (lib/content.ts valueProps, data/deals.ts, data/offers.ts). The bottom
// row shows the titles in one line; the second lines (`sub`) are not shown, kept for later.
const TRUST: Array<{ title: string; sub: string }> = [
  // TODO: add back once the tour-operator registration is real (heroTrust.iataNumber is still a placeholder):
  // { title: 'Registered Tour Operator', sub: 'Trusted & Certified' },
  { title: 'Visa Assistance', sub: 'End-to-End Support' },
  { title: '24×7 Travel Support', sub: 'Always Here for You' },
  { title: 'No-Cost EMI', sub: 'Travel Now, Pay Later' },
  // TODO: add back once family & group discounts are an actual offer:
  // { title: 'Family & Group Discounts', sub: 'Travel Together, Save More' },
];

function listFor(tab: TabId): TrendingDestination[] {
  if (tab === 'trending') {
    return TRENDING.filter((d) => d.trendingRank !== undefined).sort((a, b) => a.trendingRank! - b.trendingRank!);
  }
  return TRENDING.filter((d) => d.region === tab);
}

/*
 * The chosen region tab and how far its row is scrolled live in this page's history entry (history.state), so Back
 * from a destination page shows the same tab and cards again. A new visit to the homepage (a new entry) starts on
 * "Trending". Next.js keeps custom history state on Back/Forward (restore-reducer: preserveCustomHistoryState).
 */
const TAB_KEY = 'tdTab';
const LEFT_KEY = 'tdLeft';
const TAB_EVENT = 'td-tab-change';
const isTabId = (v: unknown): v is TabId => TRENDING_TABS.some((t) => t.id === v);
function readTab(): TabId {
  const v = (window.history.state as Record<string, unknown> | null)?.[TAB_KEY];
  return isTabId(v) ? v : 'trending';
}
function subscribeTab(onChange: () => void) {
  window.addEventListener(TAB_EVENT, onChange);
  window.addEventListener('popstate', onChange);
  return () => {
    window.removeEventListener(TAB_EVENT, onChange);
    window.removeEventListener('popstate', onChange);
  };
}
/** Adds keys to the current history entry, keeping Next.js's own state in it. */
function saveToHistory(patch: Record<string, unknown>) {
  window.history.replaceState({ ...(window.history.state as object | null), ...patch }, '');
}

/** What every package includes, as words for the line under the tabs: "hotels, sightseeing & transfers". */
const included = ((l: string[]) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} & ${l.at(-1)}` : (l[0] ?? '')))(
  TRENDING_INCLUDED.map((s) => s.toLowerCase()),
);

/* 3 · Trending destinations */
export function TrendingDestinations() {
  // The server (and hydration) render "Trending"; on the client the tab comes from this history entry.
  const tab = useSyncExternalStore(subscribeTab, readTab, () => 'trending' as TabId);
  const setTab = (id: TabId) => {
    saveToHistory({ [TAB_KEY]: id, [LEFT_KEY]: 0 });
    window.dispatchEvent(new Event(TAB_EVENT));
  };
  const [row, setRow] = useState<HTMLUListElement | null>(null);
  const reduce = useReducedMotion();
  const list = listFor(tab);

  // Back to this page: put the row back where it was scrolled when a card was opened (once, on the saved tab's row).
  const scrollRestored = useRef(false);
  useEffect(() => {
    if (!row || scrollRestored.current || tab !== readTab()) return;
    scrollRestored.current = true;
    const left = (window.history.state as Record<string, unknown> | null)?.[LEFT_KEY];
    if (typeof left === 'number' && left > 0) row.scrollTo({ left, behavior: 'instant' as ScrollBehavior });
  }, [row, tab]);
  const rememberScroll = () => {
    if (row) saveToHistory({ [LEFT_KEY]: Math.round(row.scrollLeft) });
  };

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

  // A soft fade on the edge where more tabs are out of view (data-more-start / data-more-end, trending-destinations.css).
  useEffect(() => {
    const el = tabsRef.current;
    if (!el) return;
    const sync = () => {
      const more = el.scrollWidth - el.clientWidth;
      el.toggleAttribute('data-more-start', more > 1 && el.scrollLeft > 1);
      el.toggleAttribute('data-more-end', more > 1 && el.scrollLeft < more - 1);
    };
    sync();
    el.addEventListener('scroll', sync, { passive: true });
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => {
      el.removeEventListener('scroll', sync);
      ro.disconnect();
    };
  }, []);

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
   * Arrows: one full view (as many cards as are in view: 5 on desktop) from the card already being headed to, so fast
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
      // Only the slider nearest the window's middle takes the arrows (lib/carousel-keys.ts).
      if (!dir || !ownsArrowKeys(stage.current)) return;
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

  return (
    <section aria-labelledby="td-title" className="td [font-family:var(--aj-sans),var(--font-body)]">
      {/* The pale Asia map (public/asia-map.svg), top-right, fading downward; the section clips it. */}
      <div aria-hidden className="td-asia" />

      <div className="container-av relative z-[1]">
        {/* Header on the left, tabs on the right, bottom-aligned with the line under the heading. */}
        <div className="td-top">
          <TrendingHeader />

          {/* Plain words; data-label reserves the bold width, so the row never shifts when the active tab changes. */}
          <div ref={tabsRef} role="group" aria-label="Filter destinations by region" className="td-tabs no-scrollbar">
            {TRENDING_TABS.map((t) => {
              const on = t.id === tab;
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setTab(t.id)}
                  data-label={t.label}
                  className={`td-tab ${on ? 'is-on' : ''}`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        <div ref={stage} data-arrow-carousel="" className="td-stage relative">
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
                  <Card key={d.slug} d={d} rank={i + 1} keyOn={i === keyOn} onPoint={() => { byKeys.current = false; setKeyOn(i); }} onOpen={rememberScroll} />
                ))}
              </ul>
            </motion.div>
          </AnimatePresence>

          {/* Slider arrows on the cards' outer edges, at the cards' middle height: outside the scrolling row, so they are
              never cut. "Next" only while cards follow the last one in view, "previous" only while cards come before the
              first one (applyEdges: invisible + faded out, so a hidden arrow takes no click and no keyboard focus).
              From 760px only (phones swipe). Not disabled in JSX: React drops clicks on a button whose disabled prop is
              true, even after applyEdges enables it on the page; applyEdges disables "previous" at the start instead. */}
          <div className="td-arrows">
            <button type="button" aria-label="Previous destinations" ref={prevBtn} onClick={() => step(-1)} className="td-arrow td-arrow--prev invisible opacity-0">
              <ChevronLeft aria-hidden className="h-[13px] w-[13px]" strokeWidth={2.4} />
            </button>
            <button type="button" aria-label="Next destinations" ref={nextBtn} onClick={() => step(1)} className="td-arrow td-arrow--next">
              <ChevronRight aria-hidden className="h-[13px] w-[13px]" strokeWidth={2.4} />
            </button>
          </div>
        </div>

        {/* One bottom row: two text links (same places as the old buttons) and the services in one line on the right. */}
        <div className="td-foot">
          <div className="td-links">
            <Link href="/tour-packages" className="td-link td-link--main">
              Browse all holiday packages &rarr;
            </Link>
            <a href={WHATSAPP_HREF} target="_blank" rel="noopener noreferrer" className="td-link">
              Talk to a travel expert
            </a>
          </div>
          <div className="td-foot-end">
            <ul className="td-services" aria-label="Why book with us">
              {TRUST.map(({ title }) => (
                <li key={title}>{title}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Phones (below 760px, mobile M2), in place of the row above: a full-width main button and an outline button
            (side by side from 360px), then the three services in one row of equal parts with small icons. */}
        <div className="td-foot-m">
          <div className="td-ctas">
            <Link href="/tour-packages" className="td-cta td-cta--main">
              Browse all packages
            </Link>
            <a href={WHATSAPP_HREF} target="_blank" rel="noopener noreferrer" className="td-cta td-cta--line">
              Talk to an expert
            </a>
          </div>
          <ul className="td-perks" aria-label="Why book with us">
            <li>
              <Stamp aria-hidden strokeWidth={2} />
              Visa assistance
            </li>
            <li>
              <Headset aria-hidden strokeWidth={2} />
              24×7 support
            </li>
            <li>
              <CreditCard aria-hidden strokeWidth={2} />
              No-cost EMI
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ---------- Heading intro: the swoosh draws in, then the logo plane flies up the dashed trail, once per page load ----------
   Restored from the "before top picks cleaner section" commit (919148d): the swoosh, trail, logo plane and flyPlane(),
   re-timed (owner's brief): swoosh 700ms; then the flight 600ms; then the float. */

const DRAW_MS = 700; // swoosh draw-in (CSS, td-draw)
const FLY_MS = 600;
const FLY_DELAY = DRAW_MS; // the plane takes off when the swoosh is drawn

// In memory only: a refresh starts a fresh module, so the intro plays again; re-renders and re-mounts on the same
// page never replay it. Leaving the homepage resets it (see the effect's cleanup).
let planeHasPlayed = false;

/**
 * The plane's flight as one Web Animation: points sampled every 5% along the dashed trail (the same curve the
 * visitor sees), linear between them, with one easing over the whole flight, so it never stalls mid-way. The path is
 * measured in px at take-off, so it fits whatever size the heading is. The nose follows the curve and turns to its
 * resting tilt as it lands; it grows from 0.55 to 1 and fades in; the last frame is exactly the resting position.
 */
function flyPlane(fly: HTMLElement, trail: SVGPathElement, title: HTMLElement) {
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
        : { transform: `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) rotate(${turn.toFixed(2)}deg) scale(${(0.55 + 0.45 * s).toFixed(3)})` },
    );
  }
  fly.style.willChange = 'transform, opacity';
  const timing = { duration: FLY_MS, delay: FLY_DELAY, fill: 'both' as const };
  const move = fly.animate(frames, { ...timing, easing: 'cubic-bezier(.2,.8,.2,1)' });
  const fade = fly.animate([{ opacity: 0 }, { opacity: 1, offset: 0.4 }, { opacity: 1 }], { ...timing, easing: 'linear' });
  move.onfinish = () => {
    title.classList.add('is-flown'); // CSS now holds the plane visible at rest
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

/** Label, heading and the line under it. No props, so the section's tab and slider state never re-render it. */
const TrendingHeader = memo(function TrendingHeader() {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const flyRef = useRef<HTMLSpanElement>(null);
  const trailRef = useRef<SVGPathElement>(null);

  // The server HTML is the finished state (no JavaScript: everything shown). JS "arms" it (swoosh hidden, trail and
  // plane hidden) and plays it the first time the heading is 40% in view after each page load, once fonts are ready
  // so the swoosh and flight are measured on the final text. Reduced motion or no IntersectionObserver: nothing is
  // armed. (The observer watches the h2: the header element is display: contents and has no box.)
  useEffect(() => {
    const title = titleRef.current;
    const fly = flyRef.current;
    const trail = trailRef.current;
    if (!title || !fly || !trail || planeHasPlayed || typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const path = window.location.pathname;
    title.classList.add('is-armed');
    let stop: (() => void) | null = null;
    let cancelled = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting || planeHasPlayed) return;
        io.disconnect();
        planeHasPlayed = true;
        title.classList.add('is-in');
        stop = flyPlane(fly, trail, title);
        if (!stop) title.classList.add('is-flown');
      },
      { threshold: 0.4 },
    );
    const fontsReady = document.fonts?.ready ?? Promise.resolve();
    fontsReady.then(() => {
      if (!cancelled) io.observe(title);
    });
    return () => {
      cancelled = true;
      io.disconnect();
      stop?.();
      // Unmounted before or during the flight (or React's dev double-run): leave the finished state behind.
      title.classList.remove('is-armed', 'is-in', 'is-flown');
      // Navigated away from this page (client-side): play again when the visitor comes back.
      if (window.location.pathname !== path) planeHasPlayed = false;
    };
  }, []);

  // The idle float pauses while the tab is hidden.
  useEffect(() => {
    const title = titleRef.current;
    if (!title) return;
    const onVis = () => title.classList.toggle('is-paused', document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  return (
    <header className="td-head">
      {/* Phones only (the large map is hidden there): the small map at the heading block's top right; the label,
          heading and line wrap to its left (float). */}
      <span aria-hidden className="td-asia-mini" />
      <p className="td-kick">This week&rsquo;s top picks</p>
      <h2 ref={titleRef} id="td-title" className={`td-title ${headingSans.variable}`}>
        Where travellers are{' '}
        <span className="td-title-accent">
          heading
          <svg className="td-swoosh" viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden focusable="false">
            <path d="M2 14 C 50 4, 120 2, 198 9" strokeWidth="5" vectorEffect="non-scaling-stroke" />
            <path d="M30 18 C 80 11, 140 10, 190 14" strokeWidth="2" opacity=".6" vectorEffect="non-scaling-stroke" />
          </svg>
          {/* Dashed flight path from the swoosh's end up to the plane's tail; the plane's flight follows this curve. */}
          <svg className="td-trail" viewBox="0 0 40 100" preserveAspectRatio="none" aria-hidden focusable="false">
            <path ref={trailRef} d="M1 99 C 12 92, 28 64, 38 4" vectorEffect="non-scaling-stroke" />
          </svg>
          <span ref={flyRef} className="td-jet" aria-hidden>
            <span className="td-jet-float">
              <BrandPlane className="td-jet-svg" />
            </span>
          </span>
        </span>
      </h2>
      {/* The week's most-booked note and what every package includes. */}
      <p className="td-line">
        Asia&rsquo;s most-booked holidays this week
        {included && (
          <>
            {' · '}
            <span className="td-line-incl">{included}</span> included
          </>
        )}
      </p>
    </header>
  );
});

/**
 * The line every lettered name is centred on, as a share of the card's height (all sizes: the photo box is always
 * 1 : 1.45). The 3:4 photos fill the box's height exactly (no slack for object-position), so a name moves only with a
 * zoom: up (the photo scaled from its top and lifted so its bottom edge stays on the box's bottom edge) costs
 * (1 - line) / (1 - centre); down costs line / centre. The line sits at 13%, just under the highest names (Cambodia
 * 12.0%, Maldives 12.5%, Nepal 12.8%): the largest zoom stays about 1.08 either way (Cambodia down 1.085, Thailand up
 * 1.07), and the wide names (Singapore, South Korea, Uzbekistan) keep clear of the arch, which narrows towards the top.
 */
const NAME_LINE = 0.13;

/** Zoom (k) and vertical shift (ty, a share of the box's height) that put a name centred at `centre` on NAME_LINE, the
 *  photo always covering the box: scale from the top edge, then shift (see .td-img in trending-destinations.css). */
function nameFit(centre: number | undefined) {
  if (centre === undefined) return null;
  // 0.3% more than the exact fit, so a photo whose bottom edge would land exactly on the box's never leaves a hairline.
  const k = (centre > NAME_LINE ? (1 - NAME_LINE) / (1 - centre) : NAME_LINE / centre) * 1.003;
  return { k, ty: NAME_LINE - k * centre };
}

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

function Card({ d, rank, keyOn, onPoint, onOpen }: { d: TrendingDestination; rank: number; keyOn: boolean; onPoint: () => void; onOpen: () => void }) {
  const price = formatINR(d.priceFrom);
  // The lettered name on the shared line (NAME_LINE): the photo's zoom and shift as CSS variables for .td-img.
  const fit = nameFit(d.nameCentre);
  const fitStyle = fit ? ({ '--td-k': fit.k.toFixed(4), '--td-ty': `${(fit.ty * 100).toFixed(3)}%` } as React.CSSProperties) : undefined;
  return (
    // Mouse only (touch taps also fire mouseenter, which would leave a ring behind on phones).
    <li className="td-item" onPointerEnter={(e) => { if (e.pointerType === 'mouse') onPoint(); }}>
      <Link
        href={trendingHref(d)}
        onClick={onOpen}
        aria-label={`${d.name} trips from ${price} per person`}
        className={`td-card group ${d.titleInImage ? 'is-poster' : ''} ${keyOn ? 'is-key-on' : ''}`}
      >
        <div className="td-photo">
          {/* Card widths: a fifth of the container from 1200px (249px at most), a third of the row from 760px, ~70% of
              the screen on phones. All lazy: the row is below the first screen, so its photos load once the page is idle and the
              row is near (components/NearScreenImages: the cards in view and one row-width either side). Hover zoom: .td-img in the CSS (mouse only). */}
          <Image
            src={d.image}
            alt={d.alt}
            fill
            quality={90}
            sizes="(min-width:1400px) 249px, (min-width:1200px) calc((100vw - 160px) / 5), (min-width:760px) 31vw, 72vw"
            loading="lazy"
            decoding="async"
            className="td-img object-cover"
            style={fitStyle}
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
