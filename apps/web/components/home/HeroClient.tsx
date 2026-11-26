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

/* 768px and up: two soft shades only, the top one for the navigation, the bottom one for the headline, search, chips
   and trust row (which sit low, see hero.module.css .group). No even layer over the whole photo (there was one at 18%
   until the owner's sharpness fix), so the middle of the photo shows its true colours and contrast. */
const OVERLAY =
  'linear-gradient(180deg, rgba(8,18,40,.45) 0, rgba(8,18,40,0) 22%), linear-gradient(180deg, rgba(8,18,40,0) 50%, rgba(8,18,40,.74) 100%)';

/* Slides too bright behind the headline get a stronger bottom shade (on top of OVERLAY), and only those slides. It fades
   in over the 72px just above the headline (--h1-top, from hero.module.css, follows the headline at every window size),
   so the middle of the photo stays clear. The number is how dark it is from the headline down. */
const strongerBottom = (alpha: number) =>
  `linear-gradient(180deg, rgba(8,18,40,0) calc(var(--h1-top) - 72px), rgba(8,18,40,${alpha}) calc(var(--h1-top) + 6px), rgba(8,18,40,${alpha}) 100%)`;
/* The same for a slide too bright behind the navigation: a stronger top shade, even over the header (about 100px tall
   from 768px) and gone by 240px, so the photo's subject below stays clear. */
const strongerTop = (alpha: number) =>
  `linear-gradient(180deg, rgba(8,18,40,${alpha}) 0, rgba(8,18,40,${alpha}) 100px, rgba(8,18,40,0) 240px)`;
/* Values set after the even 18% layer was removed (owner's sharpness fix). Measured at 1920 × 945 as median luminance
   (0–255) behind each text area, every slide is brought back under the levels all slides met with that layer: navigation
   67, headline 73, chips 61, trust row 39. A slide gets only the shade(s) it needs; the middle of every photo stays clear.
   hero_vietnam, hero_singapore, hero_dubai, hero_singapore_marina_bay: earlier photos, not in use (values unchanged). */
const EXTRA_SCRIM: Record<string, string> = {
  hero_thailand: `${strongerTop(0.1)}, ${strongerBottom(0.45)}`,
  hero_japan: strongerBottom(0.42),
  hero_taj: strongerBottom(0.41),
  hero_dubai: strongerBottom(0.5),
  hero_vietnam: strongerBottom(0.25),
  hero_singapore: strongerBottom(0.4),
  hero_maldives_lagoon: `${strongerTop(0.25)}, ${strongerBottom(0.62)}`,
  hero_dubai_downtown: `${strongerTop(0.2)}, ${strongerBottom(0.33)}`,
  hero_vietnam_temple: `${strongerTop(0.35)}, ${strongerBottom(0.38)}`,
  hero_singapore_aerial: `${strongerTop(0.35)}, ${strongerBottom(0.5)}`,
  hero_malaysia_petronas: strongerBottom(0.54),
};

/* The search bar's pickers (SearchPanel: position absolute, top-full) open below it. When one would not fit between the
   bar and the bottom of the window but does fit between the header and the bar, it opens upward instead. When it fits
   neither way (a short window), it stays below and its own scroll-into-view brings it fully on screen. */
const PICKER = '[class*="top-full"]';
function placePickers(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>(PICKER).forEach((panel) => {
    if (panel.dataset.placed) return;
    panel.dataset.placed = '';
    const bar = panel.closest('form')?.querySelector<HTMLElement>(':scope > div');
    if (!bar) return;
    const r = bar.getBoundingClientRect();
    const headerBottom = Math.max(0, document.querySelector('header')?.getBoundingClientRect().bottom ?? 0);
    const need = panel.offsetHeight + 16;
    const below = window.innerHeight - r.bottom;
    const above = r.top - headerBottom;
    if (need > below && need <= above) panel.dataset.openUp = '';
  });
}
/* Phones (below 768px): clear through the middle, dark at the top for the header and search bar and at the bottom for
   the offer (which adds its own scrim behind the text, see hero.module.css .offer). */
const PHONE_OVERLAY = 'linear-gradient(180deg, rgba(5,41,67,.5) 0%, rgba(5,41,67,0) 20%, rgba(5,41,67,0) 42%, rgba(5,41,67,.9) 80%)';
/* Phones: slides too bright behind the header and glass search bar get a stronger top shade (on top of PHONE_OVERLAY),
   and only those. Measured at 390 wide, the other slides sit at a median luminance of 29–61 behind the header and 60–110
   behind the search bar; the temple and the aerial Singapore photo read up to 74 and 114. It holds over the header and
   search bar (about 110px) and is gone by 200px. */
const PHONE_EXTRA_SCRIM: Record<string, string> = {
  hero_vietnam_temple: 'linear-gradient(180deg, rgba(5,41,67,.2) 0, rgba(5,41,67,.2) 110px, rgba(5,41,67,0) 200px)',
  hero_singapore_aerial: 'linear-gradient(180deg, rgba(5,41,67,.2) 0, rgba(5,41,67,.2) 110px, rgba(5,41,67,0) 200px)',
};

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
    // Only the photo layer clips, and z-[1] lifts the hero above later sections, so search popovers can float past its bottom edge.
    <section
      aria-label="Discover Asia"
      ref={sectionRef}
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
      <div className="absolute inset-0 -z-20 overflow-hidden">
      {heroSlides.map((s, i) => {
        if (!mounted.has(i)) return null;
        const p = photo(s.photo);
        // Focal point: s.focus from 768px, s.focusPhone below it (hero.module.css .photo); the same when not given.
        const focus = { '--focus': s.focus, '--focus-phone': 'focusPhone' in s && s.focusPhone ? s.focusPhone : s.focus } as CSSProperties;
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
            // 92 (allowed in next.config images.qualities); served as WebP, see next.config images.formats.
            quality={92}
            style={focus}
            className={`${css.photo} object-cover transition-opacity duration-[900ms] ${i === shown ? 'opacity-100' : 'opacity-0'}`}
          />
        );
      })}
      </div>
      <div aria-hidden className="absolute inset-0 -z-10 max-md:hidden" style={{ background: OVERLAY }} />
      <div aria-hidden className="absolute inset-0 -z-10 md:hidden" style={{ background: PHONE_OVERLAY }} />
      {Object.entries(EXTRA_SCRIM).map(([key, bg]) => (
        <div key={key} aria-hidden className={`absolute inset-0 -z-10 transition-opacity duration-[900ms] max-md:hidden ${heroSlides[shown]?.photo === key ? 'opacity-100' : 'opacity-0'}`} style={{ background: bg }} />
      ))}
      {Object.entries(PHONE_EXTRA_SCRIM).map(([key, bg]) => (
        <div key={`phone-${key}`} aria-hidden className={`absolute inset-0 -z-10 transition-opacity duration-[900ms] md:hidden ${heroSlides[shown]?.photo === key ? 'opacity-100' : 'opacity-0'}`} style={{ background: bg }} />
      ))}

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
                <span className={`block h-[5px] rounded-full bg-white transition-all ${i === slide ? 'w-[18px]' : 'w-[6px] opacity-55'}`} />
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

      <div className="flex justify-center pb-1 max-md:hidden">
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
            <span className={`block h-1.5 rounded-pill bg-white transition-all ${i === slide ? 'w-8' : 'w-3 opacity-60 group-hover:opacity-100'}`} />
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
