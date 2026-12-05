'use client';

import Image from '@/components/ui/Image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Bed, Check, Bus, Camera, ChevronLeft, ChevronRight, Plane, Stamp, UserRound, Utensils } from 'lucide-react';
import { useEffect, useRef, useState, type ComponentType } from 'react';
import type { InclusionKey, Package } from '@/data/destinations/types';
import { track } from '@/lib/analytics';
import { HeartButton } from '@/components/wishlist/HeartButton';
import { durationLabel, fromPrice, inr, packageHref, routeParts, TIER_LABEL, TIER_STARS, tiersOf, wasPrice, wishFromPackage } from '@/lib/trips';
import { useDest } from './DestinationContext';
import { focalStyle } from './focal';
import u from './ui/ui.module.css';
import s from './card.module.css';

export const INCLUSION_META: Record<InclusionKey, { label: string; Icon: ComponentType<{ size?: number; 'aria-hidden'?: boolean }> }> = {
  hotels: { label: 'Hotels', Icon: Bed },
  sightseeing: { label: 'Sightseeing', Icon: Camera },
  transfers: { label: 'Transfers', Icon: Bus },
  meals: { label: 'Meals', Icon: Utensils },
  visa: { label: 'Visa', Icon: Stamp },
  tourManager: { label: 'Tour manager', Icon: UserRound },
};


/** Seconds between photos when they move on by themselves (phones and tablets), and the slide's own length. */
const AUTO_MS = 5000;
const SLIDE_MS = 500;
const AFTER_TOUCH_MS = 5000;

/**
 * Photo carousel: native swipe (scroll-snap), round arrows on hover, dots. Index updates only when it changes.
 * Below 1024px a trip with two or more photos also moves on by itself, slowly (every 5s, a 500ms slide), only while the
 * card is on screen, never with "reduce motion", each card starting at its own moment; a finger on the photos holds
 * it. There the photos sit above the card's link, so a swipe moves the photos only, and a plain tap opens the trip.
 */
function Gallery({ pkg, eager, sizes, onOpen }: { pkg: Package; eager: boolean; sizes: string; onOpen?: () => void }) {
  const { img } = useDest();
  const router = useRouter();
  const track$ = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const count = pkg.images.length;
  useEffect(() => {
    const el = track$.current;
    if (!el || count < 2) return;
    const small = window.matchMedia('(max-width: 1023.98px)');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let onScreen = false;
    let touching = false;
    let heldUntil = 0;
    let anim = 0;
    const stop = () => {
      if (!anim) return;
      cancelAnimationFrame(anim);
      anim = 0;
      el.style.removeProperty('scroll-snap-type');
    };
    const slideTo = (i: number) => {
      stop();
      const from = el.scrollLeft;
      const to = i * el.clientWidth;
      const t0 = performance.now();
      // Snapping would pull each frame back to a photo edge: it is off while the slide runs.
      el.style.scrollSnapType = 'none';
      const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
      const frame = (now: number) => {
        const t = Math.min(1, (now - t0) / SLIDE_MS);
        el.scrollLeft = from + (to - from) * ease(t);
        if (t < 1) anim = requestAnimationFrame(frame);
        else { anim = 0; el.style.removeProperty('scroll-snap-type'); }
      };
      anim = requestAnimationFrame(frame);
    };
    const tick = () => {
      if (!small.matches || reduce.matches || !onScreen || touching || document.hidden || Date.now() < heldUntil) return;
      const i = Math.round(el.scrollLeft / Math.max(1, el.clientWidth));
      slideTo((i + 1) % count);
    };
    // Each card starts at its own moment (from its trip's name), so a list of cards never turns in step.
    const offset = [...pkg.slug].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % AUTO_MS, 7);
    let timer = 0;
    const start = window.setTimeout(() => { tick(); timer = window.setInterval(tick, AUTO_MS); }, 1500 + offset);
    const io = new IntersectionObserver(([e]) => { onScreen = !!e && e.intersectionRatio >= 0.6; }, { threshold: [0, 0.6, 1] });
    io.observe(el);
    const down = () => { touching = true; stop(); };
    const up = () => { touching = false; heldUntil = Date.now() + AFTER_TOUCH_MS; };
    el.addEventListener('touchstart', down, { passive: true });
    el.addEventListener('touchend', up, { passive: true });
    el.addEventListener('touchcancel', up, { passive: true });
    return () => {
      window.clearTimeout(start);
      window.clearInterval(timer);
      io.disconnect();
      stop();
      el.removeEventListener('touchstart', down);
      el.removeEventListener('touchend', up);
      el.removeEventListener('touchcancel', up);
    };
  }, [count, pkg.slug]);
  useEffect(() => {
    const el = track$.current;
    if (!el) return;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const i = Math.round(el.scrollLeft / Math.max(1, el.clientWidth));
        setIndex((prev) => (prev === i ? prev : i));
      });
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => { el.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, []);
  const go = (to: number) => {
    const el = track$.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({ left: Math.max(0, Math.min(count - 1, to)) * el.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
  };
  // Below 1024px the photos lie above the card's link (card.module.css): a tap opens the trip from here instead. A
  // finger that moved more than 10px was a swipe (even one at the last photo, where the row cannot scroll and a browser
  // may still send a click), and one held for more than 600ms was a long press: neither opens the trip.
  const touch = useRef<{ x: number; y: number; t: number; moved: boolean } | null>(null);
  const open = () => {
    const t = touch.current;
    touch.current = null;
    if (t && (t.moved || performance.now() - t.t > 600)) return;
    if (!window.matchMedia('(max-width: 1023.98px)').matches) return;
    onOpen?.();
    router.push(packageHref(pkg));
  };
  return (
    <div
      className={s.gallery}
      onClick={open}
      onTouchStart={(e) => { const p = e.touches[0]; if (p) touch.current = { x: p.clientX, y: p.clientY, t: performance.now(), moved: false }; }}
      onTouchMove={(e) => {
        const p = e.touches[0];
        const t = touch.current;
        if (p && t && Math.hypot(p.clientX - t.x, p.clientY - t.y) > 10) t.moved = true;
      }}
    >
      <div ref={track$} className={s.slides} aria-label={`${pkg.title}: photos`} role="group" tabIndex={0}>
        {pkg.images.map((key, i) => {
          const im = img(key);
          return (
            <div key={key} className={`${s.slide} ${u.shimmer}`} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${count}: ${im.caption}`}>
              <Image
                src={im.src} alt={i === 0 ? im.alt : ''} fill sizes={sizes} placeholder={im.blurDataURL ? 'blur' : 'empty'} blurDataURL={im.blurDataURL}
                loading={eager && i === 0 ? 'eager' : 'lazy'} className={i === 0 ? s.mainPhoto : undefined} style={focalStyle(im)}
              />
            </div>
          );
        })}
      </div>
      {count > 1 && (
        <>
          <button type="button" className={`${s.arrow} ${s.arrowPrev}`} aria-label="Previous photo" disabled={index === 0} onClick={(e) => { e.stopPropagation(); go(index - 1); }}>
            <ChevronLeft aria-hidden size={18} />
          </button>
          <button type="button" className={`${s.arrow} ${s.arrowNext}`} aria-label="Next photo" disabled={index === count - 1} onClick={(e) => { e.stopPropagation(); go(index + 1); }}>
            <ChevronRight aria-hidden size={18} />
          </button>
          <div className={s.dots} aria-hidden>
            {pkg.images.map((k, i) => <span key={k} className={i === index ? s.dotOn : undefined} />)}
          </div>
        </>
      )}
    </div>
  );
}

type Props = {
  pkg: Package;
  view?: 'grid' | 'list' | 'compact';
  /** First cards above the fold load their photo eagerly. */
  eager?: boolean;
  compare?: { checked: boolean; disabled: boolean; onChange: (checked: boolean) => void };
  position?: number;
  /**
   * Touch screens below 1024px (prompt M5), compare on: a tap anywhere on the card selects or unselects it (the heart
   * still works), "View trip" reads "Tap to select" and opens nothing; `checked` shows the yellow ring and the tick.
   */
  select?: { checked: boolean; onToggle: () => void };
  /** Touch screens below 1024px: a still touch-and-hold (450ms, under 10px of movement) starts compare with this trip. */
  onHold?: (card: HTMLElement) => void;
  /** The card just held: it lifts above the dimmed page and a yellow line draws itself once around its edge. */
  lifted?: boolean;
};

const HOLD_MS = 450;
const HOLD_SLOP = 10;

/**
 * Touch-and-hold on a card (touch pointers only). Starts only on a still finger: moving more than 10px, the browser
 * taking the touch for a scroll or a photo swipe (pointercancel), the page scrolling, or lifting the finger all cancel
 * it. While held the card presses in slightly. Returns the handlers and whether it is pressed.
 */
function useHold(onHold: ((card: HTMLElement) => void) | undefined) {
  const [pressed, setPressed] = useState(false);
  const state = useRef<{ x: number; y: number; timer: number; el: HTMLElement } | null>(null);
  const fired = useRef(0);
  const cancel = () => {
    const st = state.current;
    if (!st) return;
    window.clearTimeout(st.timer);
    window.removeEventListener('scroll', cancel, true);
    state.current = null;
    setPressed(false);
  };
  useEffect(() => cancel, []);
  if (!onHold) return { pressed: false, fired, handlers: {} };
  const handlers = {
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
      if (e.pointerType !== 'touch' || !window.matchMedia('(max-width: 1023.98px)').matches) return;
      // A new touch: the previous hold's "ignore the click that ends it" mark is spent.
      fired.current = 0;
      if ((e.target as HTMLElement).closest('button, input, label')) return;
      cancel();
      const el = e.currentTarget;
      const timer = window.setTimeout(() => {
        window.removeEventListener('scroll', cancel, true);
        state.current = null;
        setPressed(false);
        fired.current = Date.now();
        onHold(el);
      }, HOLD_MS);
      state.current = { x: e.clientX, y: e.clientY, timer, el };
      window.addEventListener('scroll', cancel, { capture: true, passive: true });
      setPressed(true);
    },
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
      const st = state.current;
      if (st && Math.hypot(e.clientX - st.x, e.clientY - st.y) > HOLD_SLOP) cancel();
    },
    onPointerUp: cancel,
    onPointerCancel: cancel,
    onPointerLeave: cancel,
    // The phone's own touch-and-hold menu (open in new tab, save image) never appears on a card.
    onContextMenu: (e: React.MouseEvent) => { if (window.matchMedia('(max-width: 1023.98px) and (hover: none)').matches || Date.now() - fired.current < 1500) e.preventDefault(); },
  };
  return { pressed, fired, handlers };
}

export function PackageCard({ pkg, view = 'grid', eager = false, compare, position, select, onHold, lifted = false }: Props) {
  const { config, img } = useDest();
  const price = fromPrice(pkg);
  const tiers = tiersOf(pkg);
  const { shown, extra } = routeParts(pkg);
  const href = packageHref(pkg);
  const sizes = view === 'list' ? '(min-width: 1024px) 300px, (min-width: 640px) 40vw, 100vw' : view === 'compact' ? '(min-width: 1024px) 300px, (min-width: 640px) 45vw, 90vw' : '(min-width: 1280px) 280px, (min-width: 1024px) 34vw, (min-width: 640px) 48vw, 100vw';
  // Packages without hotel tiers in their data show no hotel category.
  const tierLabel = !tiers.length ? null : tiers.length > 1 ? `${TIER_STARS[tiers[0]!]}–${TIER_STARS[tiers[tiers.length - 1]!]}★ hotels` : `${TIER_LABEL[tiers[0]!]} ${TIER_STARS[tiers[0]!]}★`;
  const included = (Object.keys(INCLUSION_META) as InclusionKey[]).filter((k) => pkg.inclusions[k]);
  const onOpen = () => track('package_click', { package: pkg.slug, position: position ?? 0 });
  const hold = useHold(onHold);
  // Compare on (touch): a tap anywhere but the heart selects the card instead of opening the trip. A tap that ends a
  // touch-and-hold does nothing more.
  const onClickCapture = (e: React.MouseEvent) => {
    // The click that ends the touch which started compare (however long the finger stayed) does nothing more.
    if (hold.fired.current) { hold.fired.current = 0; e.preventDefault(); e.stopPropagation(); return; }
    if (!select || (e.target as HTMLElement).closest(`.${s.heart}`)) return;
    e.preventDefault();
    e.stopPropagation();
    select.onToggle();
  };
  const cls = [s.card, s[view], select && s.selecting, select?.checked && s.selected, hold.pressed && s.pressed, lifted && s.lifted].filter(Boolean).join(' ');

  return (
    <article className={cls} aria-labelledby={`pkg-${pkg.slug}`} onClickCapture={onClickCapture} {...hold.handlers}>
      <div className={s.media}>
        <Gallery pkg={pkg} eager={eager} sizes={sizes} onOpen={onOpen} />
        {pkg.badge && <span className={s.badge}>{pkg.badge}</span>}
        <HeartButton item={wishFromPackage(pkg, img(pkg.images[0]!), config.name)} className={s.heart} />
        {select?.checked && <span className={s.tick} aria-hidden><Check size={16} strokeWidth={3} /></span>}
      </div>
      {/* The yellow line that draws itself once around a card that was just held (card.module.css .ring). */}
      {lifted && (
        <svg className={s.ring} aria-hidden><rect pathLength={1} /></svg>
      )}
      {select && <span className="sr-only" aria-live="polite">{select.checked ? `${pkg.title} selected for compare` : ''}</span>}

      <div className={s.body}>
        <ul className={s.chips} aria-label="Trip facts">
          <li className={`${u.pill} ${u.pillGreen}`}>{durationLabel(pkg)}</li>
          {pkg.tripType && <li className={u.pill}>{pkg.tripType}</li>}
          {tierLabel && <li className={u.pill}>{tierLabel}</li>}
          {pkg.rating && pkg.reviewCount ? <li className={u.pill}>★ {pkg.rating.toFixed(1)} ({pkg.reviewCount >= 1000 ? `${(pkg.reviewCount / 1000).toFixed(1)}k` : pkg.reviewCount})</li> : null}
        </ul>

        <h3 id={`pkg-${pkg.slug}`} className={s.title}>
          <Link href={href} className={s.stretched} onClick={onOpen}>{pkg.title}</Link>
        </h3>

        <p className={s.route}>
          {shown.join(' · ')}
          {extra.length > 0 && (
            <span className={s.more} tabIndex={0} aria-label={`and ${extra.join(', ')}`}>
              +{extra.length}
              <span role="tooltip" className={s.tip}>{extra.join(' · ')}</span>
            </span>
          )}
        </p>

        {view !== 'compact' && pkg.description && <p className={s.desc}>{pkg.description}</p>}

        <ul className={s.incl} aria-label="Included">
          {included.map((k) => {
            const { label, Icon } = INCLUSION_META[k];
            return <li key={k}><Icon aria-hidden size={17} />{label}</li>;
          })}
          {pkg.flightsIncluded ? <li><Plane aria-hidden size={17} />Flights</li> : <li className={s.optional}><Plane aria-hidden size={17} />Flights: optional</li>}
        </ul>

        <div className={s.foot}>
          <div className={s.price}>
            {pkg.discountPct ? (
              <p className={s.was}>
                <s>{inr(wasPrice(pkg, price))}</s>
                <span className={`${u.pill} ${u.pillAccent}`}>{pkg.discountPct}% OFF</span>
              </p>
            ) : null}
            <p className={s.now}>
              <small>From</small> <strong>{inr(price)}</strong> <small>per adult</small>
            </p>
            <p className={s.terms}>{pkg.taxes ? <>on twin sharing · taxes {pkg.taxes}</> : 'on twin sharing'}</p>
          </div>
          <div className={s.actions}>
            {select ? (
              // Compare on (touch): the button selects instead of opening the trip.
              <button type="button" className={`${u.btn} ${u.btnPrimary} ${u.btnSm} ${s.cta}`} aria-pressed={select.checked} aria-label={`Select ${pkg.title} for compare`}>
                {select.checked ? 'Selected' : 'Tap to select'}
              </button>
            ) : (
              <Link href={href} className={`${u.btn} ${u.btnPrimary} ${u.btnSm} ${u.btnArrow} ${s.cta}`} onClick={onOpen} aria-label={`View trip: ${pkg.title}`}>
                View trip <ArrowRight aria-hidden size={16} />
              </Link>
            )}
            {compare && (
              <label className={s.compare}>
                <input type="checkbox" checked={compare.checked} disabled={compare.disabled && !compare.checked} onChange={(e) => compare.onChange(e.target.checked)} />
                Compare
              </label>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

/** Placeholder card in the cream shimmer while results load. */
export function PackageCardSkeleton() {
  return (
    <div className={`${s.card} ${s.grid} ${s.skeleton}`} aria-hidden>
      <div className={`${s.media} ${u.shimmer}`} />
      <div className={s.body}>
        <div className={u.shimmer} style={{ height: 22, width: '60%', borderRadius: 8 }} />
        <div className={u.shimmer} style={{ height: 18, width: '90%', borderRadius: 8 }} />
        <div className={u.shimmer} style={{ height: 14, width: '75%', borderRadius: 8 }} />
        <div className={u.shimmer} style={{ height: 40, width: '50%', borderRadius: 8, marginTop: 'auto' }} />
      </div>
    </div>
  );
}
