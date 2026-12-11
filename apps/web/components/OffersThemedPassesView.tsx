'use client';

import Image from '@/components/ui/Image';
import { useNearScreen } from '@/hooks/useNearScreen';
import Link from 'next/link';
import { ArrowUpRight, ChevronLeft, ChevronRight, Volume2, VolumeX } from 'lucide-react';
import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import { MAX_OFFERS_PER_TAB, OFFER_TABS, type BankRef, type Offer, type OfferTab } from '@/data/offers';
import { formatOfferDate } from '@/lib/offer-terms';
import { useDetentFeedback } from '@/hooks/useDetentFeedback';
import { arrowDir, ownsArrowKeys } from '@/lib/carousel-keys';
import { OfferDetails } from './OfferDetails';
import { OfferSegments } from './OfferSegments';
import './offers-themed-passes.css';

const DAY = 86_400_000;
const SOON_DAYS = 7;
const COPIED_MS = 1500;
// Slider fades (see measure() in the component): one-row layout up to 1000px, as in the CSS.
const NARROW_MQ = '(max-width: 1000px)';
const EDGE_TOLERANCE = 4; // px a card may stick out of the content container and still be crisp
const FULLY_INSIDE = 0.99; // intersection ratio (desktop) that counts as fully inside the content container

/** Whole days left (0 = ends today), counting to the end of the offer's last day in the visitor's time zone. */
const daysLeft = (ends: string, now: number) => {
  const [y, m, d] = ends.split('-').map(Number);
  if (!y || !m || !d) return Infinity;
  const diff = new Date(y, m - 1, d, 23, 59, 59).getTime() - now;
  return diff < 0 ? -1 : Math.floor(diff / DAY);
};

const endsLabel = (days: number) => (days === 0 ? 'Ends today' : `Ends in ${days} ${days === 1 ? 'day' : 'days'}`);

const offerName = (o: Offer) => o.kicker ?? o.bank?.name ?? o.figure;

type Props = {
  offers: Offer[];
  title: string;
  /** Words of the title shown in the orange italic accent (e.g. "For You"). */
  accent?: string;
  subtitle?: string;
  viewAllHref?: string;
  /** Image and logo paths that exist in public/ (checked on the server). */
  available: string[];
  fontClass: string;
};

export function OffersThemedPassesView({ offers, title, accent, subtitle, viewAllHref, available, fontClass }: Props) {
  // Below the first screen on the homepage: the first 2x2 photos turn eager only once the section is near (after the page
  // is idle), so they are not preloaded with the first screen.
  const [sectionRef, near] = useNearScreen<HTMLElement>();
  const tabs = useMemo(() => OFFER_TABS.filter((t) => offers.some((o) => o.tab === t.id)), [offers]);
  const [tab, setTab] = useState<OfferTab | undefined>(tabs[0]?.id);
  // The featured (Best deal) offer always comes first, so it sits top-left in the slider.
  const list = useMemo(
    () => offers.filter((o) => o.tab === tab).sort((a, b) => Number(!!b.featured) - Number(!!a.featured)).slice(0, MAX_OFFERS_PER_TAB),
    [offers, tab],
  );
  const has = useMemo(() => new Set(available), [available]);
  const baseId = useId();

  // Read after mount: the server can't know the visitor's clock, and the countdown must not be baked into the HTML.
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = window.setInterval(() => setNow(Date.now()), 60 * 60 * 1000);
    return () => window.clearInterval(t);
  }, []);

  const [copied, setCopied] = useState<string | null>(null);
  const copiedTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(copiedTimer.current), []);

  // Offer details popup: opened by tapping a card; focus returns to that card on close.
  const [detail, setDetail] = useState<Offer | null>(null);
  // The photo file the card already shows (its currentSrc), so the popup draws it from its first frame (mobile M2).
  const [detailPhoto, setDetailPhoto] = useState<string | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const openOffer = (o: Offer, card: HTMLElement | null) => {
    opener.current = card?.querySelector<HTMLElement>('.otp-link') ?? null;
    setDetailPhoto(card?.querySelector<HTMLImageElement>('.otp-photo img')?.currentSrc || null);
    setDetail(o);
  };
  const openDetails = (o: Offer) => (e: MouseEvent<HTMLElement>) => {
    // A faded card (outside the content area) only scrolls into it; a click once it is crisp opens the offer.
    // (Desktop and mouse only: on touch screens a tap opens the card at once, see the rail's touch handlers.)
    const card = e.currentTarget.closest('article');
    if (card?.classList.contains('is-out')) {
      revealCard(card);
      return;
    }
    openOffer(o, card);
  };

  // ── Slider: two rows on desktop, one row up to 1000px. Moved by hand only: swipe, trackpad, shift + wheel, keys, arrows. ──
  const [reducedMotion, setReducedMotion] = useState(false);
  useEffect(() => {
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(rm.matches);
    sync();
    rm.addEventListener('change', sync);
    return () => rm.removeEventListener('change', sync);
  }, []);

  // Scrolling never re-renders React: arrows, the drag cursor class and the fades are switched on the DOM directly, and
  // all measurements are cached (re-read only on resize or a tab change), so the scroll path reads just scrollLeft.
  const track = useRef<HTMLDivElement>(null);
  // The slider box is the content container's width; the track bleeds past it to both screen edges.
  const box = useRef<HTMLDivElement>(null);
  const prevBtn = useRef<HTMLButtonElement>(null);
  const nextBtn = useRef<HTMLButtonElement>(null);
  // 1–2 offers: one row, no arrows, no fades.
  const single = list.length <= 2;
  const metrics = useRef({ step: 0, max: 0 });
  const edges = useRef<{ start: boolean; end: boolean } | null>(null);
  const target = useRef<number | null>(null); // column an arrow scroll is heading to (queues fast clicks)

  /** Column step (card width + gap) and the furthest scroll position, read once per resize or tab change. */
  const readMetrics = useCallback(() => {
    const el = track.current;
    const card = el?.querySelector<HTMLElement>('[data-offer]');
    if (!el || !card) return;
    metrics.current = { step: card.offsetWidth + (parseFloat(getComputedStyle(el).columnGap) || 0), max: el.scrollWidth - el.clientWidth };
  }, []);

  /** Show/hide the arrows and the grab cursor; touches the DOM only when the start/end state changes. */
  const applyEdges = useCallback((force = false, at?: number) => {
    const el = track.current;
    if (!el) return;
    const x = at ?? el.scrollLeft, { max } = metrics.current;
    const next = { start: x <= 2, end: x >= max - 2 };
    if (!force && edges.current?.start === next.start && edges.current?.end === next.end) return;
    edges.current = next;
    for (const [btn, hide] of [[prevBtn.current, next.start], [nextBtn.current, next.end]] as const) {
      if (!btn) continue;
      btn.hidden = hide;
      btn.disabled = hide;
    }
    el.classList.toggle('can-drag', !(next.start && next.end));
  }, []);

  // Detent feedback: one tick each time a different column reaches the snap point (scrollLeft / column step, as the
  // first column sits there at scrollLeft 0), so a fast swipe past 3 columns gives 3 ticks. Only scrolling ticks;
  // resizes and the reset on a tab change just note the current column.
  // Phones (mobile M2): ticks only for movement the visitor caused (a finger, a wheel or a mouse on the rail, or the
  // arrows); a programmatic scroll (a new tab starting at the beginning) is silent. The flag is set by the rail's own
  // touch / pointer / wheel handlers and cleared once the rail has settled (150ms after the last scroll event).
  const { tick, muted, setMuted } = useDetentFeedback();
  const detentCol = useRef(0);
  const userMoved = useRef(false);
  const touching = useRef(false);
  const detent = useCallback(
    (silent: boolean, at?: number) => {
      const el = track.current, { step } = metrics.current;
      if (!el || !step) return;
      const col = Math.round((at ?? el.scrollLeft) / step);
      if (!silent && userMoved.current && col !== detentCol.current) tick(Math.abs(col - detentCol.current));
      detentCol.current = col;
    },
    [tick],
  );

  // Fades: an IntersectionObserver whose root is the viewport narrowed to the content container's left/right edges (+4px
  // tolerance), so it reports how much of each card is inside the container without any per-scroll measuring. Desktop:
  // crisp only when fully inside. Up to 1000px (root = the full screen width): crisp when at least half on screen, i.e.
  // the card in view. The classes are toggled directly, so fading never re-renders React.
  const fades = useRef<IntersectionObserver | null>(null);
  const buildFades = useCallback(() => {
    fades.current?.disconnect();
    fades.current = null;
    const el = track.current, area = box.current;
    if (!el || !area) return;
    const cards = el.querySelectorAll<HTMLElement>('[data-offer]');
    if (single) {
      cards.forEach((c) => c.classList.remove('is-out'));
      return;
    }
    const narrow = window.matchMedia(NARROW_MQ).matches;
    const c = area.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const side = (px: number) => `${Math.round(px)}px`;
    const rootMargin = narrow ? '10000px 0px' : `10000px ${side(c.right + EDGE_TOLERANCE - vw)} 10000px ${side(EDGE_TOLERANCE - c.left)}`;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const crisp = narrow ? e.intersectionRatio >= 0.5 : e.intersectionRatio >= FULLY_INSIDE;
          e.target.classList.toggle('is-out', !crisp);
        }
      },
      { rootMargin, threshold: [0, 0.25, 0.5, 0.75, FULLY_INSIDE, 1] },
    );
    cards.forEach((card) => io.observe(card));
    fades.current = io;
  }, [single]);
  useEffect(() => () => fades.current?.disconnect(), []);

  // The scroll path: a passive listener that only flags work for the next frame (one rAF per frame), plus an
  // "is-scrolling" class (will-change) that is removed 150ms after the last scroll event.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let raf = 0;
    let idle = 0;
    let x = 0; // scrollLeft, read in the scroll event before any class change, so the frame never forces a reflow
    const frame = () => {
      raf = 0;
      applyEdges(false, x);
      detent(false, x);
    };
    const onScroll = () => {
      x = el.scrollLeft;
      if (!raf) raf = requestAnimationFrame(frame);
      if (!el.classList.contains('is-scrolling')) el.classList.add('is-scrolling');
      window.clearTimeout(idle);
      idle = window.setTimeout(() => {
        el.classList.remove('is-scrolling');
        target.current = null;
        if (!touching.current) userMoved.current = false;
      }, 150);
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      el.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
      window.clearTimeout(idle);
    };
  }, [applyEdges, detent]);

  // A new tab starts at the beginning (instantly, so it gives no ticks); measurements, arrows and fades are redone for
  // its cards, and again whenever the slider's size changes.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    el.scrollTo({ left: 0, behavior: 'instant' });
    target.current = null;
    detentCol.current = 0;
    readMetrics();
    applyEdges(true);
    buildFades();
    let raf = 0;
    const onResize = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        readMetrics();
        applyEdges(true);
        detent(true);
        buildFades();
      });
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(el);
    if (box.current) ro.observe(box.current);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [list, readMetrics, applyEdges, buildFades, detent]);

  const behavior = (): ScrollBehavior => (reducedMotion ? 'auto' : 'smooth');
  /** Arrows and arrow keys: exactly one column from the column already being headed to, so fast clicks queue up. */
  const scrollColumns = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    userMoved.current = true;
    readMetrics();
    const { step, max } = metrics.current;
    if (!step) return;
    const base = target.current ?? Math.round(el.scrollLeft / step);
    const next = Math.max(0, Math.min(Math.ceil(max / step), base + dir));
    target.current = next;
    el.scrollTo({ left: Math.min(max, next * step), behavior: behavior() });
  };
  // Scroll a faded card (on either side) into the content container: up to 1000px it is centred in it (as the snap does);
  // on desktop it moves just far enough to fit inside, which is also a column position (2 columns fill the container).
  const revealCard = (card: HTMLElement) => {
    const el = track.current, area = box.current;
    if (!el || !area) return;
    const r = card.getBoundingClientRect(), c = area.getBoundingClientRect();
    const by = window.matchMedia(NARROW_MQ).matches ? (r.left + r.right) / 2 - (c.left + c.right) / 2
      : r.right > c.right ? r.right - c.right : r.left < c.left ? r.left - c.left : 0;
    target.current = null;
    if (by) el.scrollBy({ left: by, behavior: behavior() });
  };
  // Left/Right arrow: one press = one column, whether the track itself or a card / Copy button inside it has focus
  // (clicking a card or dragging leaves focus on a button inside, where the browser would only nudge ~40px per press).
  // Held down, each key repeat queues the next column.
  const onTrackKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    scrollColumns(dir);
  };
  // The same arrows while the slider is on screen, before anything in it has focus (owner's request), when it is the
  // slider nearest the window's middle (lib/carousel-keys.ts). Not while an offer's details are open.
  const scrollColumnsRef = useRef(scrollColumns);
  scrollColumnsRef.current = scrollColumns;
  const detailOpen = detail !== null;
  useEffect(() => {
    if (detailOpen) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      const el = box.current;
      const dir = arrowDir(e, el);
      if (!dir || !el || !ownsArrowKeys(el)) return;
      e.preventDefault();
      scrollColumnsRef.current(dir);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [detailOpen]);

  // Touch (mobile M2): a tap opens the card under the finger at once, even while the cards are still settling after a
  // swipe. Tap or drag is told by movement only (under 8px and 300ms is a tap), never by waiting for the scroll to end.
  // The tap stops the cards where they are and opens that card; its touchend cancels the browser's delayed click, so the
  // card opens exactly once. The Copy button and links keep their own click. Touches also mark the movement as the
  // visitor's own (for the ticks).
  const listRef = useRef(list);
  listRef.current = list;
  const openOfferRef = useRef(openOffer);
  openOfferRef.current = openOffer;
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let start: { x: number; y: number; t: number; moved: boolean } | null = null;
    const onStart = (e: TouchEvent) => {
      touching.current = true;
      userMoved.current = true;
      const t = e.touches[0];
      start = t && e.touches.length === 1 ? { x: t.clientX, y: t.clientY, t: performance.now(), moved: false } : null;
    };
    const onMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (start && t && Math.hypot(t.clientX - start.x, t.clientY - start.y) >= 8) start.moved = true;
    };
    const onEnd = (e: TouchEvent) => {
      touching.current = e.touches.length > 0;
      const s = start;
      start = null;
      const t = e.changedTouches[0];
      if (!s || !t || s.moved || performance.now() - s.t >= 300 || Math.hypot(t.clientX - s.x, t.clientY - s.y) >= 8) return;
      const hit = e.target as Element | null;
      if (!hit || hit.closest('.otp-copy, a[href]')) return;
      const card = hit.closest<HTMLElement>('[data-offer]');
      const o = card && listRef.current.find((x) => x.id === card.dataset.offer);
      if (!card || !o) return;
      e.preventDefault();
      el.scrollTo({ left: el.scrollLeft, behavior: 'instant' });
      openOfferRef.current(o, card);
    };
    const onCancel = () => {
      touching.current = false;
      start = null;
    };
    el.addEventListener('touchstart', onStart, { passive: true });
    el.addEventListener('touchmove', onMove, { passive: true });
    el.addEventListener('touchend', onEnd, { passive: false });
    el.addEventListener('touchcancel', onCancel, { passive: true });
    return () => {
      el.removeEventListener('touchstart', onStart);
      el.removeEventListener('touchmove', onMove);
      el.removeEventListener('touchend', onEnd);
      el.removeEventListener('touchcancel', onCancel);
    };
  }, []);

  // Mouse drag: grab the slider with the cursor and swipe it, in one or two rows. Touch keeps the browser's own swipe.
  // While dragging, snap and smooth scrolling are switched off inline (React doesn't manage the rail's style); on release
  // it settles on a column, going on to the next one in the drag direction once it is dragged past 20% of a column.
  const drag = useRef<{ x: number; left: number; id: number; moved: boolean } | null>(null);
  const dragged = useRef(false);
  const DRAG_START_PX = 6;
  const onRailPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragged.current = false;
    userMoved.current = true;
    const el = track.current;
    if (e.pointerType !== 'mouse' || e.button !== 0 || !el || el.scrollWidth <= el.clientWidth) return;
    drag.current = { x: e.clientX, left: el.scrollLeft, id: e.pointerId, moved: false };
  };
  const onRailPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current, el = track.current;
    if (!d || !el) return;
    const dx = e.clientX - d.x;
    if (!d.moved) {
      if (Math.abs(dx) < DRAG_START_PX) return;
      d.moved = true;
      el.setPointerCapture(d.id);
      Object.assign(el.style, { scrollSnapType: 'none', cursor: 'grabbing', userSelect: 'none' });
      window.getSelection()?.removeAllRanges();
    }
    el.scrollLeft = d.left - dx;
  };
  const onRailPointerEnd = () => {
    const d = drag.current, el = track.current;
    drag.current = null;
    if (!d?.moved || !el) return;
    dragged.current = true; // the click that follows this release must not open or copy anything
    if (el.hasPointerCapture(d.id)) el.releasePointerCapture(d.id);
    readMetrics();
    const step = metrics.current.step || el.clientWidth;
    const pos = el.scrollLeft / step;
    const col = el.scrollLeft > d.left ? Math.ceil(pos - 0.2) : Math.floor(pos + 0.2);
    const left = Math.min(el.scrollWidth - el.clientWidth, Math.max(0, col * step));
    Object.assign(el.style, { scrollSnapType: '', cursor: '', userSelect: '' });
    target.current = null;
    el.scrollTo({ left, behavior: behavior() });
  };
  const onRailClickCapture = (e: MouseEvent<HTMLDivElement>) => {
    if (!dragged.current) return;
    dragged.current = false;
    e.preventDefault();
    e.stopPropagation();
  };

  // Copy and T&Cs sit above the card's link, so they must never open the offer.
  const own = (fn: () => void) => (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    fn();
  };

  const copy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const field = document.createElement('textarea');
      field.value = code;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.appendChild(field);
      field.select();
      document.execCommand('copy');
      field.remove();
    }
    setCopied(code);
    window.clearTimeout(copiedTimer.current);
    copiedTimer.current = window.setTimeout(() => setCopied(null), COPIED_MS);
  };

  const closeDetails = useCallback(() => {
    setDetail(null);
    requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }));
  }, []);

  const selectTab = (id: OfferTab) => setTab(id);
  // Phones and tablets: a new segment's cards come in with a short slide from the side of the segment picked.
  const slideDir = useRef<1 | -1 | 0>(0);
  const selectSegment = (id: OfferTab, dir: 1 | -1) => {
    slideDir.current = dir;
    setTab(id);
  };
  useEffect(() => {
    const el = track.current, dir = slideDir.current;
    slideDir.current = 0;
    if (!el || !dir || reducedMotion || !window.matchMedia('(max-width: 1023.98px)').matches) return;
    el.animate([{ transform: `translateX(${dir * 28}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2, .8, .2, 1)' });
  }, [tab, reducedMotion]);

  const onTabKey = (e: React.KeyboardEvent, index: number) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = tabs[(index + step + tabs.length) % tabs.length];
    if (!next) return;
    selectTab(next.id);
    document.getElementById(`${baseId}-tab-${next.id}`)?.focus();
  };

  if (!list.length || !tab) return null;

  const soonDays = (o: Offer) => {
    const days = now === null ? Infinity : daysLeft(o.validTill, now);
    return days >= 0 && days <= SOON_DAYS ? days : null;
  };

  const bigValue = (o: Offer) => {
    const [first, ...rest] = o.figure.split(' ');
    return o.theme === 'early' && o.figure.startsWith('₹') ? <><span>₹</span>{o.figure.slice(1)}</>
      : o.theme === 'kids' && rest.length ? <>{first}<span>{rest.join(' ')}</span></>
      : o.figure;
  };

  const fine = (o: Offer) => (
    <p className="otp-fine">
      {o.fine} · Valid till {formatOfferDate(o.validTill)} · T&amp;Cs apply
    </p>
  );

  // An invisible button stretched over the whole card; Copy sits above it and stops the click.
  const cardLink = (o: Offer) => (
    <button
      type="button"
      className="otp-link"
      aria-haspopup="dialog"
      aria-label={`${o.featured ? 'Best deal. ' : ''}${offerName(o)}, ${o.figure}: offer details`}
      onClick={openDetails(o)}
    />
  );

  // Plain <img>: logos are small vector or pre-sized files, and width/height (the file's own size) keep the ratio while loading.
  const bankMark = (b: BankRef, className: string) =>
    has.has(b.logo.src) ? (
      <span className={`${className} has-logo`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={b.logo.src} alt={b.name} width={b.logo.width} height={b.logo.height} loading="lazy" decoding="async" className="otp-bank-logo" />
      </span>
    ) : (
      <span className={className}>{b.name}</span>
    );

  // ── Desktop and tablet: themed passes ──
  const pass = (o: Offer, eager = false) => {
    const days = soonDays(o);
    return (
      <article key={o.id} data-offer={o.id} className={`otp-pass otp--${o.theme}${o.featured ? ' is-featured' : ''}`}>
        {cardLink(o)}
        {o.featured && <span className="otp-ribbon" aria-hidden>Best deal</span>}
        <div className="otp-photo">
          {/* Photo column: ~200 × 245px on desktop, ~105 × 290px on phones. With object-fit: cover a landscape (3:2) photo
              is drawn about 1.5 × the column height wide (~370px desktop, ~435px phones), so `sizes` gives that drawn
              width, not the column width; a smaller file would look soft. The first 2x2 (visible at load) are eager. */}
          {o.image && has.has(o.image) ? (
            <Image src={o.image} alt={o.imageAlt ?? ''} fill quality={88} sizes="(max-width: 767px) min(82vw, 320px), (min-width: 621px) 380px, 440px" loading={eager && near ? 'eager' : 'lazy'} decoding="async" style={{ objectPosition: o.imageFocus ?? 'center' }} />
          ) : (
            <div className="otp-ph" aria-hidden />
          )}
          {days !== null && <span className="otp-timer">{endsLabel(days)}</span>}
        </div>
        <div className="otp-main">
          {o.kicker && <p className="otp-kick">{o.kicker}</p>}
          <p className="otp-pre">{o.pre}</p>
          <p className="otp-big">{bigValue(o)}</p>
          {o.script ? <p className="otp-script">{o.script}</p> : o.cardLine && <p className="otp-headline">{o.cardLine}</p>}
          {o.minGroup ? (
            <span className="otp-people" aria-hidden>{Array.from({ length: o.minGroup }, (_, k) => <i key={k} />)}</span>
          ) : (
            <p className="otp-desc">{o.title}</p>
          )}
          {fine(o)}
          {o.stamp && <span className="otp-stamp" aria-hidden>{o.stamp}</span>}
        </div>
        <div className="otp-stub">
          {o.code ? (
            <>
              <small>Use code</small>
              <span className="otp-code">{o.code}</span>
              <button type="button" className="otp-copy" onClick={own(() => copy(o.code!))} aria-label={`Copy code ${o.code}`}>
                {copied === o.code ? 'Copied' : 'Copy'}
              </button>
            </>
          ) : (
            <>
              <small>No code needed</small>
              <span className="otp-auto">Applied at checkout</span>
            </>
          )}
        </div>
      </article>
    );
  };

  const bankCard = (o: Offer) => (
    <article key={o.id} data-offer={o.id} className="otp-card">
      {cardLink(o)}
      <div className="otp-card__main">
        <div className="otp-card__top">
          {o.bank && bankMark(o.bank, 'otp-card__logo')}
          <span className="otp-card__chip" aria-hidden />
        </div>
        <p className="otp-pre">{o.pre}</p>
        <p className="otp-card__big">{o.figure}</p>
        <p className="otp-card__title">{o.cardLine ?? o.title}</p>
        {fine(o)}
        <span className="otp-card__num" aria-hidden>•••• •••• •••• 2026</span>
      </div>
      <div className="otp-card__side">
        {o.perk && <span className="otp-card__perk">{o.perk}</span>}
        {!!o.partners?.length && (
          <>
            <small>Also on</small>
            <span className="otp-card__banks">{o.partners.map((b) => <span key={b.name}>{bankMark(b, 'otp-card__bank')}</span>)}</span>
          </>
        )}
        <span className="otp-card__auto">Applied at payment</span>
      </div>
    </article>
  );

  const tabList = tabs.length > 1 && (
    <div className="otp-tabs" role="tablist" aria-label="Offer type">
      {tabs.map((t, i) => (
        <button
          key={t.id}
          id={`${baseId}-tab-${t.id}`}
          type="button"
          role="tab"
          aria-selected={t.id === tab}
          aria-controls={`${baseId}-panel`}
          tabIndex={t.id === tab ? 0 : -1}
          className="otp-tab"
          onClick={() => selectTab(t.id)}
          onKeyDown={(e) => onTabKey(e, i)}
        >
          {t.label}
        </button>
      ))}
    </div>
  );

  return (
    <section ref={sectionRef} className={`otp section ${fontClass}`} aria-labelledby={`${baseId}-title`}>
      <div className="container-av">
        <div className="otp-head">
          <div className="max-w-2xl">
            <h2 id={`${baseId}-title`} className="otp-title">
              {accent && title.endsWith(accent) ? (
                <>
                  {title.slice(0, -accent.length)}
                  <em>{accent}</em>
                </>
              ) : (
                title
              )}
            </h2>
            {subtitle && <p className="otp-sub">{subtitle}</p>}
          </div>
          {/* Desktop: the pill tabs and the sound toggle. Below 1024px both give way (CSS): the segmented control below
              replaces the tabs, and phones have no sound toggle (mobile M2). */}
          <div className="otp-tools">
            {tabList}
            <button
              type="button"
              className="otp-mute"
              aria-label={muted ? 'Unmute slider sounds' : 'Mute slider sounds'}
              title={muted ? 'Unmute slider sounds' : 'Mute slider sounds'}
              onClick={() => setMuted(!muted)}
            >
              {muted ? <VolumeX aria-hidden size={17} strokeWidth={2} /> : <Volume2 aria-hidden size={17} strokeWidth={2} />}
            </button>
          </div>
        </div>
        {tabs.length > 1 && (
          <div className="otp-seg-wrap">
            <OfferSegments tabs={tabs} value={tab} onChange={selectSegment} idPrefix={baseId} panelId={`${baseId}-panel`} />
          </div>
        )}
        <div id={`${baseId}-panel`} role="tabpanel" aria-labelledby={`${baseId}-tab-${tab}`} ref={box} data-arrow-carousel="" className="otp-slider">
          <div
            ref={track}
            role="region"
            aria-label="Offers"
            tabIndex={0}
            className={`otp-rail${single ? ' is-single' : ''}`}
            onKeyDown={onTrackKey}
            onPointerDown={onRailPointerDown}
            onPointerMove={onRailPointerMove}
            onPointerUp={onRailPointerEnd}
            onPointerCancel={onRailPointerEnd}
            onClickCapture={onRailClickCapture}
            onWheel={() => {
              userMoved.current = true;
            }}
            onDragStart={(e) => e.preventDefault()}
          >
            {list.map((o, i) => (o.theme === 'bank' ? bankCard(o) : pass(o, i < 4)))}
          </div>
          {!single && (
            <>
              <button type="button" className="otp-arrow otp-arrow--prev" aria-label="Previous offers" ref={prevBtn} hidden disabled onClick={() => scrollColumns(-1)}>
                <ChevronLeft aria-hidden size={22} strokeWidth={2.25} />
              </button>
              <button type="button" className="otp-arrow otp-arrow--next" aria-label="Next offers" ref={nextBtn} onClick={() => scrollColumns(1)}>
                <ChevronRight aria-hidden size={22} strokeWidth={2.25} />
              </button>
            </>
          )}
        </div>

        {viewAllHref && (
          <div className="otp-all-row">
            <Link
              href={viewAllHref}
              className="inline-flex items-center justify-center gap-2 rounded-pill bg-primary-800 px-7 py-3.5 text-[14.5px] font-semibold text-white shadow-card transition-colors duration-200 hover:bg-primary"
            >
              View All <ArrowUpRight aria-hidden className="h-4 w-4" />
            </Link>
          </div>
        )}
      </div>

      <p className={`otp-toast${copied ? ' is-on' : ''}`} role="status" aria-live="polite">
        {copied ? 'Code copied' : ''}
      </p>

      <OfferDetails
        offer={detail}
        titleId={`${baseId}-details`}
        big={detail ? bigValue(detail) : null}
        endsLabel={detail && soonDays(detail) !== null ? endsLabel(soonDays(detail)!) : null}
        hasImage={!!detail?.image && has.has(detail.image)}
        photoSrc={detailPhoto}
        onCopy={copy}
        onClose={closeDetails}
      />
    </section>
  );
}
