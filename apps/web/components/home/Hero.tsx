'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { heroSlides, heroTrust } from '@/lib/content';
import { photo } from '@/lib/images';
import { HeroSearch } from '@/components/search/HeroSearch';
import { HeroTrustBar } from './HeroTrustBar';

const ROTATE_MS = 10000;

/* Lighter than the site-wide --hero-gradient, so the photo reads clearly; top and bottom stay dark enough for the header
   and the bottom row. */

/* Slides too bright behind the heading get an extra soft scrim there (on top of OVERLAY), and only those slides:
   the Taj Mahal's white marble sits right behind the sub-line. */
const EXTRA_SCRIM: Record<string, string> = {
  hero_taj: 'radial-gradient(ellipse 60% 38% at 50% 48%, rgba(5,41,67,.34) 0%, rgba(5,41,67,0) 100%)',
};
const OVERLAY = 'linear-gradient(180deg, rgba(5,41,67,.62) 0%, rgba(5,41,67,.28) 26%, rgba(5,41,67,.30) 62%, rgba(5,41,67,.72) 100%)';

export function Hero() {
  const [slide, setSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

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
      const match = heroSlides.findIndex((s) => s.name.includes(word) || s.country === word);
      if (match >= 0) setSlide(match);
    },
    [isPaused],
  );

  return (
    // Desktop: the whole first screen (100svh, 560px floor), under the see-through header. Phones: the screen down to the
    // top of the bottom tab bar (--tabbar-h, measured above). The top padding clears the header; the copy centres in the
    // space left between it and the dots and trust bar.
    // Only the photo layer clips, and z-[1] lifts the hero above later sections, so search popovers can float past its bottom edge.
    <section aria-label="Discover Asia" ref={sectionRef} className="relative isolate z-[1] flex min-h-[max(30rem,calc(100svh-var(--tabbar-h,calc(4rem+env(safe-area-inset-bottom)))))] flex-col pt-[calc(var(--header-sticky-h)+0.75rem)] lg:min-h-[max(35rem,100svh)] lg:pt-[calc(var(--header-utility-h)+var(--header-h)+1rem)]">
      <div className="absolute inset-0 -z-20 overflow-hidden">
      {heroSlides.map((s, i) => {
        const p = photo(s.photo);
        return (
          <Image
            key={s.photo}
            src={p.src}
            alt={i === slide ? p.alt : ''}
            fill
            priority={i === 0}
            // Eager, so no slide can fade in before its photo has arrived.
            loading="eager"
            sizes="100vw"
            quality={90}
            style={{ objectPosition: s.focus }}
            className={`object-cover transition-opacity duration-[900ms] ${i === slide ? 'opacity-100' : 'opacity-0'}`}
          />
        );
      })}
      </div>
      <div aria-hidden className="absolute inset-0 -z-10" style={{ background: OVERLAY }} />
      {Object.entries(EXTRA_SCRIM).map(([key, bg]) => (
        <div key={key} aria-hidden className={`absolute inset-0 -z-10 transition-opacity duration-[900ms] ${heroSlides[slide]?.photo === key ? 'opacity-100' : 'opacity-0'}`} style={{ background: bg }} />
      ))}

      <div className="flex flex-1 items-center pb-4 lg:pb-6">
        <div className="container-av text-center">
        {/* One line from 1100px; below that exactly two, "Discover Asia," / "Crafted Around You" (each half never wraps,
            and the <br> only shows below 1100px). The text size is never reduced to make it fit. */}
        <h1 className="mx-auto text-[28px] font-normal leading-[1.15] text-white [font-family:var(--font-marcellus)] [text-shadow:0_2px_24px_rgba(5,41,67,0.5)] lg:text-[clamp(30px,2.9vw,44px)] lg:leading-[1.14] min-[1100px]:whitespace-nowrap">
          <span className="whitespace-nowrap">Discover <span className="text-[#FEB112]">Asia,</span></span>{' '}
          <br className="min-[1100px]:hidden" />
          <span className="whitespace-nowrap">Crafted Around You</span>
        </h1>
        <p className="mx-auto mt-3.5 max-w-[46ch] text-[13.5px] leading-[1.5] text-white [text-shadow:0_1px_10px_rgba(5,41,67,0.6)] lg:mt-[18px] lg:text-[14.5px]">
          Handpicked holidays across 48 countries, planned by local experts and supported 24×7.
        </p>
        <HeroSearch onWordChange={onWordChange} />
        </div>
      </div>

      <div className="flex justify-center pb-1">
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

      <HeroTrustBar
        slides={heroSlides}
        currentIndex={slide}
        isPaused={isPaused}
        onNext={() => setSlide((s) => (s + 1) % heroSlides.length)}
        onTogglePause={() => setIsPaused((p) => !p)}
        {...heroTrust}
      />
    </section>
  );
}
