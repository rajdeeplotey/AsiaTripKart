'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * A glass bar that sticks under the header (position: sticky in the page's CSS) and shows its strip only while stuck
 * (at rest it sits on the photo's edge, where a strip would wash the photo out; only the background changes, so
 * nothing moves). Put `mark` on an empty element just before the bar and `bar` on the bar. Shared by the phone pages
 * (Trips, Wishlist).
 *
 * `restTop()` says where the bar's resting place is now (top edge, in the window), so a page can scroll a new list to
 * start right under the stuck bar.
 */
export function useStuck() {
  const mark = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  // The bar's resting place, measured from the marker while not stuck, so its place is known when stuck.
  const offset = useRef(0);
  const [stuck, setStuck] = useState(false);

  const measure = () => {
    const m = mark.current;
    const b = bar.current;
    if (!m || !b) return null;
    const header = parseFloat(getComputedStyle(b).getPropertyValue('--header-sticky-h')) || 56;
    const barTop = b.getBoundingClientRect().top;
    const isStuck = barTop <= header + 0.5 && m.getBoundingClientRect().top + offset.current < header;
    if (!isStuck) offset.current = barTop - m.getBoundingClientRect().top;
    return { header, isStuck, rest: m.getBoundingClientRect().top + offset.current };
  };

  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const s = measure();
      if (s) setStuck(s.isStuck);
    };
    const onScroll = () => { if (!raf) raf = window.requestAnimationFrame(check); };
    check();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); if (raf) window.cancelAnimationFrame(raf); };
    // measure reads only refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { mark, bar, stuck, measure };
}
