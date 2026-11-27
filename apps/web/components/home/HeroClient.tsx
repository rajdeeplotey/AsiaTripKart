'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { heroSlides, heroTrust } from '@/lib/content';
import { photo } from '@/lib/images';
import { inr } from '@/lib/trips';
import { HeroSearch } from '@/components/search/HeroSearch';
import { HeroTrustBar } from './HeroTrustBar';
import css from './hero.module.css';

const ROTATE_MS = 10000;
/** The slide-over between photos: its length and easing (the new photo covers the old one in this time). */
const MOVE_MS = 1000;
const MOVE_EASE = 'cubic-bezier(.65, .02, .2, 1)';
/** A move between two slides; dir 1: the new photo comes in from the right (forward), -1: from the left (back). */
type Move = { from: number; to: number; dir: 1 | -1 };
/** Phone swipe: the least horizontal travel that counts, and it must be clearly more sideways than up or down. */
const SWIPE_PX = 40;
const PHONE_QUERY = '(max-width: 767px)';

/** One slide's offer on phones, computed on the server from its destination's real packages (Hero.tsx). */
export type HeroOffer = { name: string; href: string; count: number; minPrice: number };

/* Readability (owner's request): from 768px one flat, even black layer over the whole photo (hero.module.css .layer,
   --hero-layer) and no shadow on any text, in the hero or the see-through header; the Popular chips keep a simple dark
   fill. Phones keep their own look (text shadows and a soft local shade behind the offer, in hero.module.css). The
   section's data-slide (the slide on screen; it switches at 45% of a slide-over) lets the phone rules strengthen a text
   shadow on one slide. */

/* The search bar's pickers (SearchPanel: position absolute, top-full, 16px off the bar) open below it, or above it when
   only that fits, or else on the roomier side. From 768px the hero stays still while the page slides over it
   (hero.module.css), so scrolling cannot bring a picker into view: each one is held to the room it has on screen,
   between the header and the window's foot or the top of the page sliding over the hero, whichever is higher, and
   scrolls inside itself when longer (so SearchPanel's own scroll-into-view never has to scroll the page). Each picker
   is placed once, as it appears. */
const PICKER = '[class*="top-full"]';
const PICKER_GAP = 16; // SearchPanel's 16px off the bar, and 16px clear of the window's foot (its scroll-mb-4)
function placePickers(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>(PICKER).forEach((panel) => {
    if ('placed' in panel.dataset) return;
    panel.dataset.placed = '';
    const bar = panel.closest('form')?.querySelector<HTMLElement>(':scope > div');
    if (!bar) return;
    const r = bar.getBoundingClientRect();
    const headerBottom = Math.max(0, document.querySelector('header')?.getBoundingClientRect().bottom ?? 0);
    const cover = root.closest('section')?.nextElementSibling?.getBoundingClientRect().top ?? Infinity;
    const below = Math.min(window.innerHeight, cover) - r.bottom - PICKER_GAP * 2;
    const above = r.top - headerBottom - PICKER_GAP * 2;
    const up = panel.offsetHeight > below && (panel.offsetHeight <= above || above > below);
    if (up) panel.dataset.openUp = '';
    panel.style.maxHeight = `${Math.max(160, Math.floor(up ? above : below))}px`;
    panel.style.overflowY = 'auto';
  });
}
export function HeroClient({ offers }: { offers: (HeroOffer | null)[] }) {
  const [slide, setSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  // Each picker is placed once, as it appears: the observer runs before the picker's own scroll-into-view check.
  useEffect(() => {
    const root = searchRef.current;
    if (!root) return;
    const mo = new MutationObserver(() => placePickers(root));
    mo.observe(root, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, []);

  /* Slides change by a "slide over": the new photo (with its own layer) slides in over the old one, which drifts a little
     the other way underneath; nothing else in the hero moves. State:
     - `shown`: the photo at rest on screen (during a move: the outgoing one);
     - `slide`: what the dots, the caption, the phone offer and data-slide show; it switches at 45% of a move;
     - `move`: the move in progress (from, to, direction), or null.
     Every change (autoplay, Next, dots, phone arrows and swipes, the search placeholder) goes through `request`. It
     ignores anything asked while a move is waiting or running, puts the target photo in the page, waits until it has
     loaded and been decoded (so it never slides in blank or half drawn), then starts the move. */
  const [shown, setShown] = useState(0);
  const [move, setMove] = useState<Move | null>(null);
  const [pending, setPending] = useState<Omit<Move, 'from'> | null>(null);
  const shownRef = useRef(0);
  const busy = useRef(false);
  const slideEls = useRef<(HTMLDivElement | null)[]>([]);
  const photoEls = useRef<(HTMLImageElement | null)[]>([]);
  const request = useCallback((target: number, hint: 'forward' | 'back' | 'nearest'): boolean => {
    const n = heroSlides.length;
    const from = shownRef.current;
    const to = ((target % n) + n) % n;
    if (busy.current || to === from) return false;
    busy.current = true;
    const dir = hint === 'forward' ? 1 : hint === 'back' ? -1 : to > from ? 1 : -1;
    setMounted((prev) => (prev.has(to) ? prev : new Set(prev).add(to)));
    setPending({ to, dir });
    return true;
  }, []);

  // Phones: picking a slide by hand (swipe, dot, previous / next) stops the slideshow for good, so the offer being read
  // never changes under the visitor (only when the pick is taken, not while a move is still running).
  const goTo = (i: number, hint: 'forward' | 'back' | 'nearest') => {
    if (request(i, hint)) setIsPaused(true);
  };
  const current = heroSlides[slide]!;
  const offer = offers[slide] ?? null;

  // Photos: only the first is loaded up front (priority). Every other one is put in the page one slide ahead, so it has
  // arrived before the slider moves on, and stays once shown (no re-fetch when the slider comes round again); a dot
  // puts its own photo in the page when picked, and the move waits for it.
  const [mounted, setMounted] = useState<ReadonlySet<number>>(() => new Set([0, 1 % heroSlides.length]));
  const [loaded, setLoaded] = useState<ReadonlySet<number>>(() => new Set());
  const markLoaded = (i: number) => setLoaded((prev) => (prev.has(i) ? prev : new Set(prev).add(i)));
  useEffect(() => {
    const next = (shown + 1) % heroSlides.length;
    setMounted((prev) => (prev.has(next) ? prev : new Set(prev).add(next)));
  }, [shown]);

  // A requested photo that has arrived is decoded first, then the move starts.
  useEffect(() => {
    if (!pending) return;
    const el = photoEls.current[pending.to];
    if (!el || !(loaded.has(pending.to) || (el.complete && el.naturalWidth > 0))) return;
    let live = true;
    el.decode()
      .catch(() => {})
      .then(() => {
        if (!live) return;
        setPending(null);
        setMove({ from: shownRef.current, to: pending.to, dir: pending.dir });
      });
    return () => {
      live = false;
    };
  }, [pending, loaded]);

  // The move itself (Web Animations API, transform only, plus the incoming photo's shadow on its leading edge). Both
  // photos stay fully opaque; the incoming one is on top. will-change is set for the move only, and when it ends the
  // animations are gone (fill: none), so the photo at rest carries no transform at all; the outgoing one is hidden.
  // Reduced motion: no sliding, the new photo fades in over 200ms instead.
  useLayoutEffect(() => {
    if (!move) return;
    const inEl = slideEls.current[move.to];
    const outEl = slideEls.current[move.from];
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timing: KeyframeAnimationOptions = reduce ? { duration: 200, easing: 'linear' } : { duration: MOVE_MS, easing: MOVE_EASE };
    const anims: Animation[] = [];
    const edge = `${move.dir > 0 ? -40 : 40}px 0 60px -30px rgba(0, 0, 0, 0.55)`;
    if (inEl) {
      if (reduce) anims.push(inEl.animate([{ opacity: 0 }, { opacity: 1 }], timing));
      else {
        inEl.style.willChange = 'transform';
        anims.push(inEl.animate([{ transform: `translateX(${move.dir * 100}%)`, boxShadow: edge }, { transform: 'translateX(0)', boxShadow: edge }], timing));
      }
    }
    if (outEl && !reduce) {
      outEl.style.willChange = 'transform';
      anims.push(outEl.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${move.dir * -16}%)` }], timing));
    }
    const caption = window.setTimeout(() => setSlide(move.to), (reduce ? 200 : MOVE_MS) * 0.45);
    let live = true;
    Promise.all(anims.map((a) => a.finished))
      .catch(() => {})
      .then(() => {
        if (!live) return;
        for (const el of [inEl, outEl]) if (el) el.style.willChange = '';
        shownRef.current = move.to;
        setSlide(move.to);
        setShown(move.to);
        setMove(null);
        busy.current = false;
      });
    return () => {
      live = false;
      window.clearTimeout(caption);
      anims.forEach((a) => a.cancel());
      for (const el of [inEl, outEl]) if (el) el.style.willChange = '';
    };
  }, [move]);

  // Phones: the hero ends exactly where the fixed bottom tab bar begins. The bar's real height (it includes the safe
  // area) is measured into --tabbar-h; until then the CSS falls back to 4rem + the safe area.
  useEffect(() => {
    const bar = document.querySelector<HTMLElement>('nav[aria-label="Primary"]');
    const section = sectionRef.current;
    if (!bar || !section) return;
    const sync = () => section.style.setProperty('--tabbar-h', `${bar.offsetHeight}px`);
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(bar);
    return () => ro.disconnect();
  }, []);

  // Read after mount because the server cannot know the visitor's motion preference.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setIsPaused(true);
  }, []);

  // Autoplay: no slide change while the browser tab is hidden (it starts again, with a full display time, on return).
  const [tabHidden, setTabHidden] = useState(false);
  useEffect(() => {
    const sync = () => setTabHidden(document.visibilityState === 'hidden');
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, []);
  // Re-armed on every slide change, so a slide picked by the visitor gets its full display time.
  useEffect(() => {
    if (isPaused || tabHidden) return;
    const t = setInterval(() => request(shownRef.current + 1, 'forward'), ROTATE_MS);
    return () => clearInterval(t);
  }, [isPaused, tabHidden, slide, request]);

  // The search placeholder steers the photo while it types, unless the visitor paused the slideshow or the tab is
  // hidden (both pause the slideshow). Its words follow
  // the slides' order, so each step (and the wrap back to the first) is a move forward.
  const onWordChange = useCallback(
    (word: string) => {
      if (isPaused || tabHidden) return;
      // Or by its destination: the Malaysia slide's caption names the city (Kuala Lumpur), not the country.
      const match = heroSlides.findIndex((s) => s.name.includes(word) || s.country === word || s.destination === word.toLowerCase());
      if (match >= 0) request(match, 'forward');
    },
    [isPaused, tabHidden, request],
  );

  return (
    // Desktop: the whole first screen (100svh, 560px floor), under the see-through header. Phones: the screen down to the
    // top of the bottom tab bar (--tabbar-h, measured above). The top padding clears the header; the copy centres in the
    // space left between it and the dots and trust bar.
    // Only the photo layer clips, and z-[1] lifts the hero above later sections on phones, so search popovers can float
    // past its bottom edge. From 768px the hero is one screen, sticky, under the page that follows (hero.module.css).
    <section
      aria-label="Discover Asia"
      ref={sectionRef}
      data-slide={heroSlides[slide]?.photo}
      onTouchStart={(e) => {
        const t = e.touches[0];
        touchStart.current = t && window.matchMedia(PHONE_QUERY).matches ? { x: t.clientX, y: t.clientY } : null;
      }}
      onTouchEnd={(e) => {
        const start = touchStart.current;
        const t = e.changedTouches[0];
        touchStart.current = null;
        if (!start || !t) return;
        const dx = t.clientX - start.x;
        const dy = t.clientY - start.y;
        if (Math.abs(dx) >= SWIPE_PX && Math.abs(dx) > Math.abs(dy) * 1.5) goTo(shownRef.current + (dx < 0 ? 1 : -1), dx < 0 ? 'forward' : 'back');
      }}
      className={`${css.hero} relative isolate z-[1] flex min-h-[max(30rem,calc(100svh-var(--tabbar-h,calc(4rem+env(safe-area-inset-bottom)))))] flex-col pt-[calc(var(--header-sticky-h)+0.75rem)] max-md:pt-[calc(var(--header-sticky-h)+4px)] max-md:[touch-action:pan-y_pinch-zoom] lg:min-h-[max(35rem,100svh)] lg:pt-[calc(var(--header-utility-h)+var(--header-h)+1rem)]`}>
      {/* A size container (hero.module.css .photos), so a slide's focus can be worked out from the photo's drawn size. */}
      <div className={`${css.photos} absolute inset-0 -z-20 overflow-hidden`}>
      {heroSlides.map((s, i) => {
        if (!mounted.has(i)) return null;
        const p = photo(s.photo);
        // Focal point: s.focus from 768px, s.focusPhone below it (hero.module.css .photo); the same when not given.
        // s.topGuard (El Nido): from 768px the photo fills the hero's width, so it is drawn 100cqw × its ratio tall and
        // (drawn − hero) is what the vertical % of s.focus shares out. Its top edge goes to that share, but at least
        // topGuard.y of the drawn height down (what lies above, the pale sky and the horizon, stays off screen), and far
        // enough that the photo's row at topGuard.keepAbove (El Nido: the small boat's foot) sits above the headline
        // (--copy-top: the headline's top, plus some air, measured up from the hero's foot; hero.module.css); at most
        // topGuard.max of the spare height; never below the top edge (a window taller than the photo).
        // s.tipGuard (Dubai): the other way round, the top edge goes up by the focus share at most until the photo's row
        // at tipGuard.y (the mast's tip) is tipGuard.gap px below the hero's top, so it is never cut.
        let desktopFocus: string = s.focus;
        const topGuard = 'topGuard' in s ? s.topGuard : undefined;
        const tipGuard = 'tipGuard' in s ? s.tipGuard : undefined;
        if (topGuard || tipGuard) {
          const [x = '50%', y = '50%'] = s.focus.split(' ');
          const drawn = `100cqw * ${p.height / p.width}`;
          const spare = `(${drawn} - 100cqh)`;
          // How far the photo's top edge goes up: the focus share, raised to the lower limits, held to the upper ones.
          let up = `${spare} * ${parseFloat(y) / 100}`;
          if (topGuard) {
            const keep = `${drawn} * ${topGuard.keepAbove} - 100cqh + var(--copy-top, 0px)`;
            up = `min(max(${up}, ${drawn} * ${topGuard.y}, ${keep}), ${spare} * ${topGuard.max})`;
          }
          if (tipGuard) up = `min(${up}, ${drawn} * ${tipGuard.y} - ${tipGuard.gap}px)`;
          desktopFocus = `${x} calc(-1 * max(0px, ${up}))`;
        }
        // s.leftGuard (Singapore): a photo wider than the hero (its full height shows, the sides are cut). The left edge
        // shifts by the focus share of the spare width, but never so far that the photo's column at leftGuard.x (Marina
        // Bay Sands' left tip) comes closer than leftGuard.gap px to the hero's left edge. For focus values with a plain
        // horizontal share only (desktop and phone alike).
        // Optional per-slide fields, read loosely so the code stays valid whichever slides use them.
        const opt = s as { leftGuard?: { x: number; gap: number }; headlineShade?: boolean | { strength: number; side: number; below: number } };
        const leftGuard = opt.leftGuard;
        const headlineShade = opt.headlineShade;
        const guardLeft = (pos: string) => {
          if (!leftGuard) return pos;
          const [x = '50%', y = '50%'] = pos.split(' ');
          const drawnW = `100cqh * ${p.width / p.height}`;
          const spareW = `(${drawnW} - 100cqw)`;
          return `calc(-1 * max(0px, min(${spareW} * ${parseFloat(x) / 100}, ${drawnW} * ${leftGuard.x} - ${leftGuard.gap}px))) ${y}`;
        };
        const phoneFocus = 'focusPhone' in s && s.focusPhone ? s.focusPhone : s.focus;
        const focus = { '--focus': guardLeft(desktopFocus), '--focus-phone': guardLeft(phoneFocus) } as CSSProperties;
        // Each photo and its own layer are one box, so they move as one. At rest only the photo shown is visible; in a
        // move, the incoming one is on top and the outgoing one under it, both fully opaque.
        const incoming = move?.to === i;
        const visible = incoming || (move ? move.from === i : shown === i);
        return (
          <div
            key={s.photo}
            ref={(el) => {
              slideEls.current[i] = el;
            }}
            data-photo={s.photo}
            className={`${css.slide} absolute inset-0`}
            style={{ opacity: visible ? 1 : 0, zIndex: incoming ? 2 : visible ? 1 : 0 }}
          >
          <Image
            ref={(el) => {
              photoEls.current[i] = el;
            }}
            src={p.src}
            alt={i === slide ? p.alt : ''}
            fill
            // The first slide's photo is preloaded; the others load lazily, when put in the page one slide ahead (above).
            priority={i === 0}
            onLoad={() => markLoaded(i)}
            onError={() => markLoaded(i)}
            // A panorama (wider than 2:1, e.g. the Maldives cover) fills a portrait phone's height, so it shows far wider
            // than the screen: ask for that width there, or phones get a blurry small copy. Others: the screen width,
            // unless the slide gives its own (s.sizes).
            sizes={'sizes' in s && s.sizes ? s.sizes : p.width / p.height > 2 ? `(max-width: 767px) ${Math.round((p.width / p.height) * 200)}vw, 100vw` : '100vw'}
            // 92 (allowed in next.config images.qualities); served as WebP, see next.config images.formats. A slide with
            // `original` (lib/content.ts) is served as its file on disk instead, untouched: no resize, no re-encode.
            quality={92}
            unoptimized={'original' in s && s.original === true}
            style={focus}
            className={`${css.photo} object-cover`}
          />
            {/* From 768px: this photo's even layer (hero.module.css .layer, strength --hero-layer; none on El Nido),
                over the photo and moving with it. Phones: none. */}
            <div aria-hidden className={css.layer} />
            {/* s.headlineShade (Dubai, Maldives, Singapore): one soft shade behind the headline group only, moving with
                this photo (hero.module.css .headlineShade). `true` uses the defaults; an object gives this slide's own
                strength and reach (px to each side and below the group). From 768px. */}
            {headlineShade && (
              <div
                aria-hidden
                className={css.headlineShade}
                style={
                  typeof headlineShade === 'object'
                    ? ({ '--shade-strength': headlineShade.strength, '--shade-side': `${headlineShade.side}px`, '--shade-below': `${headlineShade.below}px` } as CSSProperties)
                    : undefined
                }
              />
            )}
          </div>
        );
      })}
      </div>
      {/* A very soft black fade behind the see-through top bar and header only (hero.module.css .topShade, strength
          --hero-top-shade), on every slide: above the photo and its layer, below all the content and the header. */}
      <div aria-hidden className={`${css.topShade} -z-10`} />

      {/* Phones: only the glass search bar (HeroSearch) sits up here, just under the header; the heading stays as the
          page's hidden H1. From 768px: the one-line headline, the search pill and the Popular chips as one centred group,
          placed low over the photo (hero.module.css .group); this row is then just the space above the dots. */}
      <div className="flex md:flex-1">
        <div className={`${css.group} container-av text-center max-md:px-[clamp(14px,3.8vw,16px)] max-md:text-left`}>
          {/* One line from 768px: it never wraps, the clamp in .group h1 shrinks it instead. */}
          <h1 className="mx-auto text-[28px] font-normal leading-[1.15] text-white [font-family:var(--font-marcellus)] max-md:sr-only">
            Discover <span className="text-[#FEB112]">Asia,</span> Crafted Around You
          </h1>
          {/* Not shown (at any width, as before on phones), but kept for search engines and screen readers. */}
          <p className="sr-only">Handpicked holidays across 48 countries, planned by local experts and supported 24×7.</p>
          <div ref={searchRef} className={css.search}>
            <HeroSearch onWordChange={onWordChange} />
          </div>
        </div>
      </div>

      {/* Phones only: the offer for the place in the photo, at the foot of the hero. Sizes scale with the screen width
          between a minimum (360px) and a maximum (about 430px). */}
      <div className={`${css.offer} mt-auto flex flex-col gap-3 px-[clamp(14px,3.8vw,16px)] pb-[clamp(12px,3.4vw,16px)] text-white [--focus-ring:#FFFFFF] [font-family:var(--font-manrope)] md:hidden`}>
        <p aria-live="polite" className="sr-only">
          {current.name}. {offer ? `${offer.name}: ${offer.count} ${offer.count === 1 ? 'trip' : 'trips'} from ${inr(offer.minPrice)} per person.` : ''}
        </p>
        <div className="flex items-center justify-between gap-3">
          <p className="flex min-w-0 items-center gap-1.5 text-[clamp(11.5px,3.1vw,13.5px)] font-semibold">
            <span aria-hidden className="h-[clamp(7px,2vw,8px)] w-[clamp(7px,2vw,8px)] shrink-0 rounded-full bg-[#FEB112]" />
            <span className="truncate">{current.name}</span>
          </p>
          {/* Each dot's button is 14px wide (26px for the current one); the ::before makes it 44px tall to tap. */}
          <div className="flex shrink-0 items-center">
            {heroSlides.map((sl, i) => (
              <button
                key={sl.photo}
                type="button"
                aria-label={`Show ${[sl.name, sl.country].filter(Boolean).join(', ')}`}
                aria-current={i === slide}
                onClick={() => goTo(i, 'nearest')}
                className={`relative grid h-6 place-items-center before:absolute before:inset-x-0 before:-inset-y-2.5 before:content-[''] ${i === slide ? 'w-[26px]' : 'w-[14px]'}`}
              >
                <span className={`block h-[5px] rounded-full bg-white outline outline-1 outline-[rgba(0,0,0,.35)] transition-all ${i === slide ? 'w-[18px]' : 'w-[6px] opacity-55'}`} />
              </button>
            ))}
          </div>
        </div>

        {/* Name, price and button change together, with a short fade (none with reduced motion). */}
        <div key={slide} className={`${css.fade} flex flex-col gap-3`}>
          <p className="text-[clamp(32px,9vw,40px)] leading-[1.05] [font-family:var(--font-marcellus)]">{offer ? offer.name : 'Discover Asia'}</p>
          {offer && (
            <p className="text-[clamp(13px,3.6vw,15px)] leading-snug">
              {offer.count} {offer.count === 1 ? 'trip' : 'trips'} · from{' '}
              <b className="text-[clamp(17px,4.6vw,20px)] font-bold text-[#FEB112]">{inr(offer.minPrice)}</b> per person
            </p>
          )}
          <Link
            href={offer ? offer.href : '/tour-packages'}
            className="flex h-[clamp(48px,12.8vw,54px)] items-center justify-center gap-2 rounded-[12px] bg-[#C4401A] text-[clamp(14.5px,3.9vw,16px)] font-bold text-white transition-colors hover:bg-[#A8361A]"
          >
            {offer ? `View ${offer.name} trips` : 'Browse all trips'} <span aria-hidden>→</span>
          </Link>
        </div>

        <p className="text-center text-[clamp(12.5px,3.3vw,14px)]">
          or{' '}
          <Link href="/#plan-my-trip" className="relative font-semibold underline underline-offset-[3px] before:absolute before:inset-x-0 before:-inset-y-3 before:content-['']">
            plan a custom trip
          </Link>
        </p>

        <div className="flex items-center justify-between gap-3">
          <p className="flex min-w-0 items-center gap-2 whitespace-nowrap text-[clamp(11.5px,3.1vw,13px)]">
            <span className="rounded-full bg-white px-2 py-0.5 font-bold text-[#052943]">
              {heroTrust.rating.toFixed(1)} <span aria-hidden className="text-[#E9A100]">★</span>
              <span className="sr-only"> out of 5 rating,</span>
            </span>
            <span className="truncate">{heroTrust.travellers} travellers</span>
          </p>
          {/* 30–34px circles; the ::before makes each at least 44px to tap. */}
          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              aria-label="Previous destination"
              onClick={() => goTo(shownRef.current - 1, 'back')}
              className="relative grid h-[clamp(30px,8vw,34px)] w-[clamp(30px,8vw,34px)] place-items-center rounded-full border border-white/45 bg-white/[0.14] text-white before:absolute before:-inset-[7px] before:content-['']"
            >
              <ChevronLeft size={17} strokeWidth={2.2} aria-hidden />
            </button>
            <button
              type="button"
              aria-label="Next destination"
              onClick={() => goTo(shownRef.current + 1, 'forward')}
              className="relative grid h-[clamp(30px,8vw,34px)] w-[clamp(30px,8vw,34px)] place-items-center rounded-full bg-white text-[#052943] before:absolute before:-inset-[7px] before:content-['']"
            >
              <ChevronRight size={17} strokeWidth={2.2} aria-hidden />
            </button>
          </div>
        </div>
      </div>

      <div className={`${css.dots} flex justify-center pb-1 max-md:hidden`}>
        {heroSlides.map((s, i) => (
          // The thin bar is the visible dot; the 24px button around it is the tap target.
          <button
            key={s.photo}
            type="button"
            aria-label={`Show ${[s.name, s.country].filter(Boolean).join(', ')}`}
            aria-current={i === slide}
            onClick={() => request(i, 'nearest')}
            className="group grid h-6 min-w-6 place-items-center px-1"
          >
            <span className={`block h-1.5 rounded-pill bg-white outline outline-1 outline-[rgba(0,0,0,.35)] transition-all ${i === slide ? 'w-8' : 'w-3 opacity-60 group-hover:opacity-100'}`} />
          </button>
        ))}
      </div>

      {/* display: contents, so from 768px the bar lays out exactly as a direct child of the section. Hidden on phones. */}
      <div className="contents max-md:hidden">
        <HeroTrustBar
          slides={heroSlides}
          currentIndex={slide}
          isPaused={isPaused}
          onNext={() => request(shownRef.current + 1, 'forward')}
          onTogglePause={() => setIsPaused((p) => !p)}
          {...heroTrust}
        />
      </div>
    </section>
  );
}
