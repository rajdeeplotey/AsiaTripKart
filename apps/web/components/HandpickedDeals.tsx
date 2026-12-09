'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import Image from '@/components/ui/Image';
import Link from 'next/link';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { deals, type Deal, type DealLayout } from '@/data/deals';
import { poppinsLightBold } from './handpicked-fonts';
import { useNearScreen } from '@/hooks/useNearScreen';
import './handpicked-deals.css';

const COUNT = deals.length;
const CAN_LOOP = COUNT > 1;
// Two clones per end so a neighbour still peeks in while the slider rests on the outermost landing clone.
const CLONES = CAN_LOOP ? 2 : 0;
const SLIDES = CAN_LOOP ? [...deals.slice(-CLONES), ...deals, ...deals.slice(0, CLONES)] : deals;

const GAP = 3;
/** Phones (below 768px, mobile M2): 12px between banners, each 88% of the width but at most 520px. */
const PHONE_GAP = 12;
const PHONE_MAX = 520;
const ASPECT = 2.45;
const DESKTOP_QUERY = '(min-width: 768px)';
const DESKTOP_RATIO = 0.749;
const MOBILE_RATIO = 0.88;
const TRANSITION_MS = 600;
const DRAG_THRESHOLD = 0.12;
const CLICK_SLOP_PX = 5;

const mod = (value: number) => ((value % COUNT) + COUNT) % COUNT;
const realIndexOf = (pos: number) => mod(pos - CLONES);
const isClone = (pos: number) => pos < CLONES || pos >= CLONES + COUNT;
const toRealPos = (pos: number) => realIndexOf(pos) + CLONES;

type Size = { viewport: number; slide: number; gap: number };
type Drag = { pointerId: number; startX: number; startOffset: number; moved: boolean };

const PRICE_FORMAT = new Intl.NumberFormat('en-IN');

type AdProps = { deal: Deal };

function Tagline({ deal }: AdProps) {
  if (!deal.line1 && !deal.line2) return null;
  return (
    <span className="hd-tagline">
      {deal.line1 && <span className="hd-line1">{deal.line1}</span>}
      {deal.line1 && deal.line2 && ' '}
      {deal.line2 && <span className="hd-line2">{deal.line2}</span>}
    </span>
  );
}

function Price({ deal }: AdProps) {
  const { priceLabel, price, priceSuffix = 'pp' } = deal;
  if (price === undefined) return null;
  return (
    <span className="hd-price">
      {priceLabel && <span className="hd-price-label">{priceLabel}</span>}
      <span className="hd-price-amount">₹ {PRICE_FORMAT.format(price)}</span>
      {priceSuffix && <span className="hd-price-suffix">{priceSuffix}</span>}
    </span>
  );
}

function Terms({ deal }: AdProps) {
  const show = deal.terms ?? deal.price !== undefined;
  return show ? <span className="hd-terms">T&amp;C Apply</span> : null;
}

// Every layout keeps the vertical middle of the banner's outer columns clear, because the arrows sit there.

/** Loud, centred sale poster. */
function PosterAd({ deal }: AdProps) {
  return (
    <>
      <span className="hd-scrim" />
      {deal.badge && <span className="hd-badge">{deal.badge}</span>}
      <span className="hd-poster-column">
        {deal.headline && <span className="hd-headline">{deal.headline}</span>}
        <Tagline deal={deal} />
        {deal.highlight && <span className="hd-highlight">{deal.highlight}</span>}
        <Price deal={deal} />
        {deal.offer && <span className="hd-offer">{deal.offer}</span>}
        {deal.cta && <span className="hd-cta">{deal.cta}</span>}
      </span>
      <Terms deal={deal} />
    </>
  );
}

/** Destination at the top of one side, offer at the bottom of the same side. */
function StackedAd({ deal }: AdProps) {
  return (
    <>
      <span className="hd-scrim" />
      {deal.badge && <span className="hd-badge">{deal.badge}</span>}
      <span className="hd-stack-top">
        {deal.headline && <span className="hd-headline">{deal.headline}</span>}
        <Tagline deal={deal} />
      </span>
      <span className="hd-stack-bottom">
        {deal.highlight && <span className="hd-highlight">{deal.highlight}</span>}
        <Price deal={deal} />
        {deal.offer && <span className="hd-offer">{deal.offer}</span>}
        {deal.cta && <span className="hd-cta">{deal.cta}</span>}
      </span>
      <Terms deal={deal} />
    </>
  );
}

/** Solid angled panel on one side, leaving the rest of the photo clean. */
function SplitAd({ deal }: AdProps) {
  return (
    <>
      {deal.badge && <span className="hd-badge">{deal.badge}</span>}
      <span className="hd-panel">
        <span className="hd-panel-top">
          {deal.headline && <span className="hd-headline">{deal.headline}</span>}
          <Tagline deal={deal} />
        </span>
        <span className="hd-panel-bottom">
          {deal.highlight && <span className="hd-highlight">{deal.highlight}</span>}
          <Price deal={deal} />
          {deal.offer && <span className="hd-offer">{deal.offer}</span>}
          {deal.cta && <span className="hd-cta">{deal.cta}</span>}
          <Terms deal={deal} />
        </span>
      </span>
    </>
  );
}

/** Magazine cover: centred masthead above the subject, offer details in a strip along the bottom. */
function EditorialAd({ deal }: AdProps) {
  return (
    <>
      <span className="hd-scrim" />
      <span className="hd-masthead">
        {deal.badge && <span className="hd-badge">{deal.badge}</span>}
        {deal.headline && <span className="hd-headline">{deal.headline}</span>}
        <span className="hd-rule" />
        <Tagline deal={deal} />
      </span>
      <span className="hd-strip">
        {deal.highlight && <span className="hd-highlight">{deal.highlight}</span>}
        <Price deal={deal} />
        {deal.offer && <span className="hd-offer">{deal.offer}</span>}
        {deal.cta && <span className="hd-cta">{deal.cta}</span>}
        <Terms deal={deal} />
      </span>
    </>
  );
}

const AD_LAYOUTS: Record<DealLayout, (props: AdProps) => React.JSX.Element> = {
  poster: PosterAd,
  stacked: StackedAd,
  split: SplitAd,
  editorial: EditorialAd,
};

/** Offer design drawn over the photo; sized in cqw so it scales with the banner like part of the image. */
function DealContent({ deal }: AdProps) {
  const { layout, side = 'right', tone = 'dark', badge, headline, line1, line2, highlight, price, offer, cta } = deal;
  if (!(badge || headline || line1 || line2 || highlight || price !== undefined || offer || cta)) return null;
  const Ad = AD_LAYOUTS[layout];
  return (
    <span className={`hd-ad hd-ad--${layout} hd-ad--${side} hd-ad--${tone}`}>
      <Ad deal={deal} />
    </span>
  );
}

/** Full-bleed deals slider. `autoplay` is the delay in ms; pass false to turn it off. */
export function HandpickedDeals({ autoplay = 5000 }: { autoplay?: number | false }) {
  const viewportRef = useRef<HTMLDivElement>(null);
  // The section sits far below the first screen: its photos load once it is about 1.5 screens away (after the page is idle).
  const [sectionRef, near] = useNearScreen<HTMLElement>();
  const trackRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<Drag | null>(null);
  const suppressClickRef = useRef(false);

  const [size, setSize] = useState<Size | null>(null);
  const [pos, setPos] = useState(CLONES);
  const [animate, setAnimate] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const realIndex = CAN_LOOP ? realIndexOf(pos) : 0;
  const paused = hovered || dragging || keyboardFocus || tabHidden || reducedMotion;

  // Read by `go`, which stays stable so the autoplay and keyboard effects don't re-run every render.
  const latestRef = useRef({ pos, size });
  latestRef.current = { pos, size };

  const go = useCallback((delta: 1 | -1) => {
    if (!CAN_LOOP) return;
    const { pos: p, size: s } = latestRef.current;
    const track = trackRef.current;
    if (isClone(p)) {
      if (!s || !track) return;
      // On a landing clone, swap to its identical real slide under the same on-screen offset, as a drag does,
      // so the press moves on at once instead of waiting for the clone to settle.
      const currentX = new DOMMatrixReadOnly(getComputedStyle(track).transform).m41;
      const restClone = Math.floor((s.viewport - s.slide) / 2) - p * (s.slide + s.gap);
      flushSync(() => {
        setAnimate(false);
        setPos(toRealPos(p));
        setDragOffset(currentX - restClone);
      });
      // Commit the jump before re-enabling the transition, or the browser would animate it.
      void track.offsetWidth;
      setDragOffset(0);
      setAnimate(true);
      setPos(toRealPos(p) + delta);
      return;
    }
    setAnimate(true);
    setPos(p + delta);
  }, []);

  const settle = () => {
    if (!isClone(pos)) return;
    setAnimate(false);
    setPos(toRealPos(pos));
  };

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    let last = '';
    const measure = () => {
      const width = viewport.clientWidth;
      // --fit (app/globals.css): below 1 on a wide but short desktop window, so the banner (its width, and so its
      // height, at the same 2.45 shape) gets smaller there; 1 everywhere else, which gives the same sizes as before.
      const fit = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--fit')) || 1;
      const key = `${width}|${fit}`;
      if (key === last) return;
      last = key;
      const desktop = window.matchMedia(DESKTOP_QUERY).matches;
      setAnimate(false);
      setSize(desktop ? { viewport: width, slide: Math.floor(width * DESKTOP_RATIO * fit), gap: GAP } : { viewport: width, slide: Math.min(PHONE_MAX, Math.floor(width * MOBILE_RATIO)), gap: PHONE_GAP });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    // A height change alone can change --fit without changing the slider's width.
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  // transitionend doesn't fire if the transition was interrupted or the tab was hidden, so a timer backs it up.
  useEffect(() => {
    if (!isClone(pos)) return;
    const timer = window.setTimeout(() => {
      setAnimate(false);
      setPos(toRealPos(pos));
    }, TRANSITION_MS + 50);
    return () => window.clearTimeout(timer);
  }, [pos]);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      setTabHidden(document.hidden);
      setReducedMotion(motion.matches);
    };
    update();
    document.addEventListener('visibilitychange', update);
    motion.addEventListener('change', update);
    return () => {
      document.removeEventListener('visibilitychange', update);
      motion.removeEventListener('change', update);
    };
  }, []);

  // Keyed on the real index so settling off a clone doesn't restart the countdown. After a move the countdown
  // also covers the slide-in, so every banner rests for the full `autoplay` delay once it has arrived.
  const firstAutoplayRef = useRef(true);
  useEffect(() => {
    if (!autoplay || !CAN_LOOP || paused) return;
    const delay = autoplay + (firstAutoplayRef.current ? 0 : TRANSITION_MS);
    firstAutoplayRef.current = false;
    const timer = window.setTimeout(() => go(1), delay);
    return () => window.clearTimeout(timer);
  }, [autoplay, paused, realIndex, go]);

  // While the slider is mostly on screen the arrow keys move it, even before anything inside it has focus.
  // Only when nothing else is focused, so arrows still work as usual in fields, tabs and other widgets.
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport || !CAN_LOOP) return;
    let inView = false;
    const observer = new IntersectionObserver(([entry]) => (inView = !!entry?.isIntersecting), { threshold: 0.5 });
    observer.observe(viewport);
    const onKey = (e: KeyboardEvent) => {
      if (!inView || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const active = document.activeElement;
      if (active && active !== document.body && active !== document.documentElement) return;
      e.preventDefault();
      go(e.key === 'ArrowRight' ? 1 : -1);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      observer.disconnect();
      document.removeEventListener('keydown', onKey);
    };
  }, [go]);

  // The focused slide just became aria-hidden, so focus follows the centre slide.
  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track?.contains(document.activeElement)) return;
    (track.children[pos] as HTMLElement | undefined)?.focus({ preventScroll: true });
  }, [pos]);

  const step = size ? size.slide + size.gap : 0;
  const restX = (p: number) => (size ? Math.floor((size.viewport - size.slide) / 2) - p * step : 0);
  const clampOffset = (offset: number) => Math.max(-step, Math.min(step, offset));

  const endDrag = (dx: number) => {
    const drag = dragRef.current;
    if (!drag) return;
    dragRef.current = null;
    setDragging(false);
    setDragOffset(0);
    setAnimate(true);
    if (drag.moved && size && Math.abs(dx) > size.slide * DRAG_THRESHOLD) setPos((p) => p + (dx < 0 ? 1 : -1));
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!CAN_LOOP || !size || e.button !== 0) return;
    suppressClickRef.current = false;
    // Grabbing mid-transition continues from where the track visually is. Clones look identical to their real
    // slide, so jumping to the real position under the same offset is invisible.
    const currentX = new DOMMatrixReadOnly(getComputedStyle(e.currentTarget).transform).m41;
    const startOffset = clampOffset(currentX - restX(pos));
    if (isClone(pos)) {
      setAnimate(false);
      setPos(toRealPos(pos));
    }
    dragRef.current = { pointerId: e.pointerId, startX: e.clientX, startOffset, moved: false };
    setDragOffset(startOffset);
    setDragging(true);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const dx = e.clientX - drag.startX;
    if (!drag.moved && Math.abs(dx) > CLICK_SLOP_PX) {
      drag.moved = true;
      suppressClickRef.current = true;
      // Captured only once it's a real drag: capturing on press would retarget the click away from the link.
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    if (drag.moved) setDragOffset(clampOffset(drag.startOffset + dx));
  };

  const onSlideClick = (e: React.MouseEvent<HTMLAnchorElement>, index: number) => {
    if (suppressClickRef.current) {
      e.preventDefault();
      return;
    }
    if (index === pos) return;
    e.preventDefault();
    if (isClone(pos)) return;
    setAnimate(true);
    setPos(index);
  };

  if (COUNT === 0) return null;

  // Before the first measurement the CSS percentages lay the slider out, so the server render doesn't shift.
  const trackStyle: React.CSSProperties & Record<`--hd-${string}`, string | number> = size
    ? {
        '--hd-slide-w': `${size.slide}px`,
        '--hd-slide-h': `${Math.round(size.slide / ASPECT)}px`,
        transform: `translate3d(${restX(pos) + dragOffset}px, 0, 0)`,
      }
    : { '--hd-pos': pos };

  return (
    <section ref={sectionRef} className="section hd-section" aria-labelledby="hd-title">
      <div className="container-av">
        <div className={`hd-head ${poppinsLightBold.variable}`}>
          <p className="hd-eyebrow">
            <span aria-hidden="true" className="hd-eyebrow-dia" />
            <span aria-hidden="true" className="hd-eyebrow-line" />
            <span className="hd-eyebrow-text">Limited-time offers</span>
            <span aria-hidden="true" className="hd-eyebrow-line" />
            <span aria-hidden="true" className="hd-eyebrow-dia" />
          </p>
          <h2 id="hd-title" className="hd-heading">
            Handpicked <strong>Asia Deals</strong>
            <span aria-hidden="true" className="hd-dot" />
          </h2>
          <p className="hd-sub">Seasonal packages picked by our experts.</p>
        </div>
      </div>
      <div
        ref={viewportRef}
        className="hd-viewport"
        role="group"
        aria-roledescription="carousel"
        aria-labelledby="hd-title"
        onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
        onPointerLeave={(e) => e.pointerType === 'mouse' && setHovered(false)}
        onFocus={(e) => setKeyboardFocus(e.target.matches(':focus-visible'))}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setKeyboardFocus(false);
        }}
        onKeyDown={(e) => {
          if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
          e.preventDefault();
          go(e.key === 'ArrowRight' ? 1 : -1);
        }}
      >
        <div
          ref={trackRef}
          className="hd-track"
          style={trackStyle}
          data-animate={animate}
          data-dragging={dragging}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={(e) => endDrag(e.clientX - (dragRef.current?.startX ?? e.clientX))}
          onPointerCancel={() => endDrag(0)}
          onPointerLeave={() => {
            if (!dragRef.current?.moved) endDrag(0);
          }}
          onTransitionEnd={(e) => {
            if (e.target === e.currentTarget && e.propertyName === 'transform') settle();
          }}
        >
          {SLIDES.map((deal, index) => {
            const isCentre = index === pos;
            const isFirst = index === CLONES;
            // Eager only after hydration: React would otherwise emit a preload hint per slide into the server HTML.
            const distance = Math.abs(realIndexOf(index) - realIndex);
            const isNear = size !== null && Math.min(distance, COUNT - distance) <= CLONES;
            return (
              <Link
                key={`${deal.id}-${index}`}
                href={deal.href}
                className={`hd-slide${isCentre ? ' hd-slide--centre' : ''}`}
                aria-hidden={isCentre ? undefined : true}
                tabIndex={isCentre ? 0 : -1}
                draggable={false}
                onClick={(e) => onSlideClick(e, index)}
              >
                <Image
                  src={deal.image}
                  alt={deal.alt}
                  fill
                  sizes="(min-width: 768px) 75vw, min(88vw, 520px)"
                  className="hd-image"
                  draggable={false}
                  // The centre slide and its neighbours (one slide each side) once the section is near; the rest lazily.
                  loading={near && (isFirst || isNear) ? 'eager' : 'lazy'}
                />
                <DealContent deal={deal} />
                <span className="hd-overlay" />
              </Link>
            );
          })}
        </div>
        {CAN_LOOP && (
          <>
            <button type="button" className="hd-arrow hd-arrow--prev" aria-label="Previous deal" onClick={() => go(-1)}>
              <ChevronLeft aria-hidden className="hd-arrow-icon" />
            </button>
            <button type="button" className="hd-arrow hd-arrow--next" aria-label="Next deal" onClick={() => go(1)}>
              <ChevronRight aria-hidden className="hd-arrow-icon" />
            </button>
          </>
        )}
      </div>
      {/* Phones (below 768px): dots under the banners showing which one is in the centre (a swipe or the autoplay
          changes it; too small to tap, so they are indicators only, docs/mobile-rules.md). */}
      {CAN_LOOP && (
        <div className="hd-pager" aria-hidden>
          {deals.map((d, i) => (
            <span key={d.id} className={i === realIndex ? 'is-on' : undefined} />
          ))}
        </div>
      )}
    </section>
  );
}
