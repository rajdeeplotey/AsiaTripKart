'use client';

import { useEffect, useRef } from 'react';

/** The share of the cover's width a big cover word spans on phones (docs/mobile-rules.md, prompt M4). */
const SHARE = 0.88;

/**
 * Phones (below 760px): sizes the cover's big word (Kerala's "KERALA", Vietnam's sky name, every element marked
 * data-fit inside the same cover) so it spans 88% of the cover's width whatever its letters and face. The word is
 * absolutely placed decoration or a one-line heading, so its size never moves anything else on the page. Wider screens
 * keep the stylesheet's sizes (the inline size is removed). Re-measured when the face arrives and when the cover resizes.
 */
export function CoverFit() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const hero = ref.current?.closest('section');
    if (!hero) return;
    const words = [...hero.querySelectorAll<HTMLElement>('[data-fit]')];
    if (!words.length) return;
    const mq = window.matchMedia('(max-width: 759.98px)');
    const fit = () => {
      for (const w of words) {
        w.style.removeProperty('font-size');
        if (!mq.matches) continue;
        const size = parseFloat(getComputedStyle(w).fontSize);
        const width = w.getBoundingClientRect().width;
        if (!size || !width) continue;
        w.style.fontSize = `${((size * hero.clientWidth * SHARE) / width).toFixed(2)}px`;
      }
    };
    fit();
    document.fonts?.ready.then(fit).catch(() => {});
    let last = hero.clientWidth;
    const ro = new ResizeObserver(() => {
      if (hero.clientWidth === last) return;
      last = hero.clientWidth;
      fit();
    });
    ro.observe(hero);
    mq.addEventListener('change', fit);
    return () => {
      ro.disconnect();
      mq.removeEventListener('change', fit);
    };
  }, []);
  return <span ref={ref} hidden />;
}
