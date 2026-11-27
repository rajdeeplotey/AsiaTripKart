'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { heroSlides, heroTrust } from '@/lib/content';
import { photo } from '@/lib/images';
import { inr } from '@/lib/trips';
import { HeroSearch } from '@/components/search/HeroSearch';
import { HeroTrustBar } from './HeroTrustBar';
import css from './hero.module.css';

const ROTATE_MS = 10000;
/** Phone swipe: the least horizontal travel that counts, and it must be clearly more sideways than up or down. */
const SWIPE_PX = 40;
const PHONE_QUERY = '(max-width: 767px)';

/** One slide's offer on phones, computed on the server from its destination's real packages (Hero.tsx). */
export type HeroOffer = { name: string; href: string; count: number; minPrice: number };

/* Readability (owner's request): from 768px one flat, even black layer over the whole photo (hero.module.css .layer,
   --hero-layer) and no shadow on any text, in the hero or the see-through header; the Popular chips keep a simple dark
   fill. Phones keep their own look (text shadows and a soft local shade behind the offer, in hero.module.css). The
   section's data-slide (the photo on screen) lets the phone rules strengthen a text shadow on one slide. */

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

  // Phones: picking a slide by hand (swipe, dot, previous / next) stops the slideshow for good, so the offer being read
  // never changes under the visitor.
  const goTo = (i: number) => {
    setSlide((i + heroSlides.length) % heroSlides.length);
    setIsPaused(true);
  };
  const current = heroSlides[slide]!;
  const offer = offers[slide] ?? null;

  // Photos: only the first is loaded up front (priority). Every other one is put in the page one slide ahead, so it has
  // arrived before the slider moves on, and stays once shown (no re-fetch when the slider comes round again). `shown` is
  // the slide whose photo is on screen: it follows `slide` as soon as that photo has loaded, so a jump to a slide whose
  // photo is still on its way (a dot) keeps the current photo up until the new one can fade in: never a blank frame.
  const [mounted, setMounted] = useState<ReadonlySet<number>>(() => new Set([0, 1 % heroSlides.length]));
  const [loaded, setLoaded] = useState<ReadonlySet<number>>(() => new Set());
  const [shown, setShown] = useState(0);
  const markLoaded = (i: number) => setLoaded((prev) => (prev.has(i) ? prev : new Set(prev).add(i)));
  useEffect(() => {
    const next = (slide + 1) % heroSlides.length;
    setMounted((prev) => (prev.has(slide) && prev.has(next) ? prev : new Set(prev).add(slide).add(next)));
  }, [slide]);
  useEffect(() => {
    if (slide === 0 || loaded.has(slide)) setShown(slide);
  }, [slide, loaded]);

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

  // Re-armed on every slide change, so a slide picked by the visitor gets its full display time.
  useEffect(() => {
    if (isPaused) return;
    const t = setInterval(() => setSlide((s) => (s + 1) % heroSlides.length), ROTATE_MS);
    return () => clearInterval(t);
  }, [isPaused, slide]);

  // The search placeholder steers the photo while it types, unless the visitor paused the slideshow.
  const onWordChange = useCallback(
    (word: string) => {
      if (isPaused) return;
      // Or by its destination: the Malaysia slide's caption names the city (Kuala Lumpur), not the country.
      const match = heroSlides.findIndex((s) => s.name.includes(word) || s.country === word || s.destination === word.toLowerCase());
      if (match >= 0) setSlide(match);
    },
    [isPaused],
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
      data-slide={heroSlides[shown]?.photo}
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
        if (Math.abs(dx) >= SWIPE_PX && Math.abs(dx) > Math.abs(dy) * 1.5) goTo(slide + (dx < 0 ? 1 : -1));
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
        let desktopFocus: string = s.focus;
        if ('topGuard' in s && s.topGuard) {
          const [x = '50%', y = '50%'] = s.focus.split(' ');
          const drawn = `100cqw * ${p.height / p.width}`;
          const spare = `(${drawn} - 100cqh)`;
          const keep = `${drawn} * ${s.topGuard.keepAbove} - 100cqh + var(--copy-top, 0px)`;
          desktopFocus = `${x} calc(-1 * max(0px, clamp(${spare} * ${parseFloat(y) / 100}, max(${drawn} * ${s.topGuard.y}, ${keep}), ${spare} * ${s.topGuard.max})))`;
        }
        const focus = { '--focus': desktopFocus, '--focus-phone': 'focusPhone' in s && s.focusPhone ? s.focusPhone : s.focus } as CSSProperties;
        return (
          <Image
            key={s.photo}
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
            className={`${css.photo} object-cover transition-opacity duration-[900ms] ${i === shown ? 'opacity-100' : 'opacity-0'}`}
          />
        );
      })}
      </div>
      {/* From 768px: the one even layer over the whole photo (hero.module.css .layer, strength --hero-layer), above the
          photo and below all the content. Phones: none. */}
      <div aria-hidden className={`${css.layer} -z-10`} />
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
                aria-label={`Show ${sl.name}, ${sl.country}`}
                aria-current={i === slide}
                onClick={() => goTo(i)}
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
              onClick={() => goTo(slide - 1)}
              className="relative grid h-[clamp(30px,8vw,34px)] w-[clamp(30px,8vw,34px)] place-items-center rounded-full border border-white/45 bg-white/[0.14] text-white before:absolute before:-inset-[7px] before:content-['']"
            >
              <ChevronLeft size={17} strokeWidth={2.2} aria-hidden />
            </button>
            <button
              type="button"
              aria-label="Next destination"
              onClick={() => goTo(slide + 1)}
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
            aria-label={`Show ${s.name}, ${s.country}`}
            aria-current={i === slide}
            onClick={() => setSlide(i)}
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
          onNext={() => setSlide((s) => (s + 1) % heroSlides.length)}
          onTogglePause={() => setIsPaused((p) => !p)}
          {...heroTrust}
        />
      </div>
    </section>
  );
}
