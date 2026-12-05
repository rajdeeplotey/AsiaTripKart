'use client';

import { useEffect, useRef, useState } from 'react';

/** The share of the cover's width a big cover word spans on phones (docs/mobile-rules.md, prompt M4). */
const SHARE = 0.88;

/**
 * A cover's big word (Kerala's "KERALA", Vietnam's sky name) that, below 760px, sizes itself to span 88% of the cover's
 * width whatever its letters and face. Wider screens keep the stylesheet's size. The size is React state, so the server
 * HTML and the first client render match (no size), and it is measured after hydration, again when the face arrives and
 * when the cover's width changes. The word is placed decoration or a one-line heading, so its size moves nothing else.
 */
export function FitText({ as: Tag = 'span', className, children, hidden }: { as?: 'p' | 'span'; className?: string; children: string; hidden?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const [size, setSize] = useState<string | undefined>(undefined);
  useEffect(() => {
    const el = ref.current;
    const hero = el?.closest('section');
    if (!el || !hero) return;
    const mq = window.matchMedia('(max-width: 759.98px)');
    const fit = () => {
      if (!mq.matches) { setSize(undefined); return; }
      // Measure at the stylesheet's size (the inline size taken off for the measurement), then scale.
      const prev = el.style.fontSize;
      el.style.fontSize = '';
      const base = parseFloat(getComputedStyle(el).fontSize);
      const width = el.getBoundingClientRect().width;
      el.style.fontSize = prev;
      if (base && width) setSize(`${((base * hero.clientWidth * SHARE) / width).toFixed(2)}px`);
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
  return (
    <Tag ref={ref as never} className={className} aria-hidden={hidden || undefined} style={size ? { fontSize: size } : undefined}>
      {children}
    </Tag>
  );
}
