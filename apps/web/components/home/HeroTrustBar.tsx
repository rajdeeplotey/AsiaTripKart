'use client';

import { ChevronRight, Headphones, Pause, Play, ShieldCheck, Star, User } from 'lucide-react';
import { useLayoutEffect, useRef } from 'react';

export type HeroTrustSlide = { name: string; country: string };

const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';
// 32px circles; the ::before keeps a 44px tap target.
const ROUND_BUTTON = `relative grid h-8 w-8 shrink-0 place-items-center rounded-full transition-colors duration-200 before:absolute before:-inset-1.5 before:content-[''] ${FOCUS}`;
const ICON = { size: 15, strokeWidth: 2, 'aria-hidden': true } as const;
// The facts after the rating pill; any that don't fit on the one line are hidden (see useFitOneLine).
const FACT = 'flex shrink-0 items-center gap-1.5 whitespace-nowrap';
/* White text on the photo, with no strip behind it: a text shadow (and the same as a drop shadow on the icons).
   --trust-shadow lets one slide strengthen it (hero.module.css, by the hero's data-slide). */
const SHADOW =
  '[text-shadow:var(--trust-shadow,0_1px_3px_rgba(0,0,0,.6),0_0_12px_rgba(0,0,0,.4))] [&_svg]:[filter:drop-shadow(0_1px_3px_rgba(0,0,0,.6))_drop-shadow(0_0_12px_rgba(0,0,0,.4))]';

/** Keeps the list on one line: shows every item, then hides each one (after the first) whose right edge overflows. */
function useFitOneLine() {
  const ref = useRef<HTMLUListElement>(null);
  useLayoutEffect(() => {
    const list = ref.current;
    if (!list) return;
    const fit = () => {
      const items = [...list.children] as HTMLElement[];
      items.forEach((li) => (li.style.display = ''));
      const right = list.getBoundingClientRect().right + 0.5;
      let full = false;
      items.slice(1).forEach((li) => {
        if (full || li.getBoundingClientRect().right > right) {
          li.style.display = 'none';
          full = true;
        }
      });
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(list);
    return () => ro.disconnect();
  }, []);
  return ref;
}

export function HeroTrustBar({
  slides,
  currentIndex,
  isPaused,
  onNext,
  onTogglePause,
  rating,
  reviewCount,
  reviewsUrl,
  travellers,
  iataNumber,
}: {
  slides: HeroTrustSlide[];
  currentIndex: number;
  isPaused: boolean;
  onNext: () => void;
  onTogglePause: () => void;
  rating: number;
  reviewCount: number;
  reviewsUrl: string;
  travellers: string;
  iataNumber: string;
}) {
  const current = slides[currentIndex];
  const listRef = useFitOneLine();
  const reviews = reviewCount.toLocaleString('en-IN');

  return (
    <>
      {/* No strip or gradient behind the row (owner's request): its white text and icons read on the photo with shadows
          (SHADOW), the reviews badge keeps its own white pill. The list takes the room left of the controls and stays on one line (useFitOneLine hides what doesn't fit). */}
      <div className="container-av flex items-center justify-between gap-4 pb-4 [font-family:var(--font-manrope)] lg:pb-5">
        {/* py-3 with -my-1.5: the same height as before (py-1.5), with room inside the overflow clip for the shadows' glow. */}
        <ul ref={listRef} className={`-ml-1 -my-1.5 flex min-w-0 flex-1 flex-nowrap items-center gap-x-4 overflow-hidden py-3 pl-1 text-[12px] font-semibold text-white lg:gap-x-6 lg:text-[12.5px] ${SHADOW}`}>
          <li className="shrink-0">
            {/* The pseudo-element extends the tap area to 44px without making the pill itself taller. */}
            <a
              href={reviewsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`relative flex items-center gap-1 whitespace-nowrap rounded-lg bg-white px-2.5 py-1 text-[#14110F] [text-shadow:none] [&_svg]:[filter:none] before:absolute before:inset-x-0 before:-inset-y-2.5 ${FOCUS}`}
            >
              <span aria-hidden className="font-extrabold text-[#1A73E8]">G</span>
              <span className="font-extrabold">{rating.toFixed(1)}</span>
              <span className="sr-only"> out of 5 on Google, </span>
              <span className="flex">
                {Array.from({ length: 5 }, (_, i) => (
                  <Star key={i} size={11} className={`fill-[#B7791F] text-[#B7791F] ${i > 0 ? 'max-[639px]:hidden' : ''}`} aria-hidden />
                ))}
              </span>
              {/* Phones: "G 4.8 ★" only, so one more fact fits on the line; the count stays for screen readers. */}
              <span className="text-[#5E564E] max-[639px]:sr-only">{reviews} reviews</span>
            </a>
          </li>
          <li className={FACT}>
            <User {...ICON} /> {travellers} travellers
          </li>
          <li className={FACT}>
            <Headphones {...ICON} /> 24×7 on-trip support
          </li>
          <li className={FACT}>
            <ShieldCheck {...ICON} /> Secure payments · {iataNumber}
          </li>
        </ul>

        <div className="flex shrink-0 items-center gap-2.5">
          {/* Fixed size, so a longer destination name can't re-wrap the bar or shift the hero as the slides change.
              The height is fixed too (h-8, a one-line caption's height): a name that wraps to two lines (e.g.
              "Petronas Twin Towers, Kuala Lumpur") overflows it evenly above and below instead of making the row taller.
              Hidden until 768px because below that it would push the trust items past two lines. */}
          {current && (
            <p className={`hidden h-8 w-32 flex-col justify-center text-right md:flex lg:w-44 ${SHADOW}`}>
              <span className="block text-[11px] text-white">Now showing</span>
              <span className="block text-[12.5px] font-bold leading-tight text-white">{current.name}, {current.country}</span>
            </p>
          )}
          <button
            type="button"
            aria-label={isPaused ? 'Play slideshow' : 'Pause slideshow'}
            onClick={onTogglePause}
            className={`${ROUND_BUTTON} border border-white/40 bg-[rgba(14,18,15,0.4)] text-white hover:bg-[rgba(14,18,15,0.65)]`}
          >
            {isPaused ? <Play {...ICON} /> : <Pause {...ICON} />}
          </button>
          <button
            type="button"
            aria-label="Next destination"
            onClick={onNext}
            className={`${ROUND_BUTTON} bg-white text-[#14110F] hover:bg-[#E8E2D8]`}
          >
            <ChevronRight size={17} strokeWidth={2} aria-hidden />
          </button>
        </div>
      </div>
    </>
  );
}
