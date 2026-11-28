'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import css from './hero.module.css';

/** Desktop with a mouse or trackpad only: phones and touch screens scroll exactly as before. */
const SETTLE_QUERY = '(min-width: 760px) and (hover: hover) and (pointer: fine)';
/** A touch this recent (a touchscreen laptop) means the scroll came from a finger: no settling. */
const TOUCH_GRACE_MS = 1000;
/** scrollend fallback (browsers without it): the page counts as at rest this long after the last scroll event. */
const REST_MS = 150;

/**
 * Everything after the homepage hero, as one block (hero.module.css .next: from 768px it slides up over the sticky hero
 * as a rounded panel). It also lets the page settle between the hero and the first section (owner's request): when the
 * page comes to rest anywhere between the very top (A) and the point where the first section's top edge sits right
 * under the solid header (B), it glides on to B if the visitor was scrolling down, or back to A if up. So one wheel
 * step, arrow key or Page Down from the top lands on B, and one step up from B lands back on the top.
 * It only reacts once scrolling has stopped (scrollend), never to the wheel itself, so native scrolling, the sticky
 * hero and the header's switch are untouched; below B (and on phones and touch) the page scrolls freely. Reduced
 * motion: the same, but instant.
 */
export function HomeAfterHero({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const settleOn = window.matchMedia(SETTLE_QUERY);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const lg = window.matchMedia('(min-width: 1024px)');
    let lastY = window.scrollY;
    let dir: 1 | -1 = 1;
    let touchedAt = -Infinity;
    let restTimer = 0;

    // B: this block's top (the first section's top edge) right under the solid header, 56px tall below 1024px and
    // 68px from there (the header's own tokens, h-header-sticky / lg:h-header).
    const pointB = () => {
      const root = getComputedStyle(document.documentElement);
      const header = parseFloat(root.getPropertyValue(lg.matches ? '--header-h' : '--header-sticky-h')) || 0;
      return Math.round(el.getBoundingClientRect().top + window.scrollY - header);
    };
    const settle = () => {
      if (!settleOn.matches || performance.now() - touchedAt < TOUCH_GRACE_MS) return;
      const y = window.scrollY;
      const b = pointB();
      if (b <= 0 || y <= 1 || y >= b - 1) return; // at A, at B or below it: nothing to do
      window.scrollTo({ top: dir > 0 ? b : 0, behavior: reduce.matches ? 'instant' : 'smooth' });
    };

    const hasScrollEnd = 'onscrollend' in window;
    const onScroll = () => {
      const y = window.scrollY;
      if (y !== lastY) dir = y > lastY ? 1 : -1;
      lastY = y;
      if (!hasScrollEnd) {
        window.clearTimeout(restTimer);
        restTimer = window.setTimeout(settle, REST_MS);
      }
    };
    const onTouch = () => {
      touchedAt = performance.now();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    if (hasScrollEnd) window.addEventListener('scrollend', settle);
    window.addEventListener('touchstart', onTouch, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('scrollend', settle);
      window.removeEventListener('touchstart', onTouch);
      window.clearTimeout(restTimer);
    };
  }, []);

  return (
    <div ref={ref} className={css.next}>
      {children}
    </div>
  );
}
