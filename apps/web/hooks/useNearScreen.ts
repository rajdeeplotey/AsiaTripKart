'use client';

import { useEffect, useRef, useState } from 'react';

/** Runs `fn` once the page has finished loading and the browser is idle (the first screen's own files come first). */
export function whenPageIdle(fn: () => void): () => void {
  let idle = 0;
  let timer = 0;
  const go = () => {
    if (typeof window.requestIdleCallback === 'function') idle = window.requestIdleCallback(fn, { timeout: 2000 });
    else timer = window.setTimeout(fn, 200);
  };
  if (document.readyState === 'complete') go();
  else window.addEventListener('load', go, { once: true });
  return () => {
    window.removeEventListener('load', go);
    if (idle && typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idle);
    window.clearTimeout(timer);
  };
}

/** How far ahead images start loading: 1.5 screens above and below; inside a scrolling row, one row-width either side. */
export const NEAR_MARGIN = { rootMargin: '150% 0px 150% 0px', scrollMargin: '0px 100% 0px 100%' } as IntersectionObserverInit;

/**
 * True once the element is within about 1.5 screens of the viewport, checked only after the page has loaded and the
 * browser is idle, so photos below the first screen never compete with the first screen's. Stays true.
 */
export function useNearScreen<T extends Element>() {
  const ref = useRef<T>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (near) return;
    let io: IntersectionObserver | null = null;
    const stop = whenPageIdle(() => {
      const el = ref.current;
      if (!el || typeof IntersectionObserver === 'undefined') return setNear(true);
      io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          io?.disconnect();
        }
      }, NEAR_MARGIN);
      io.observe(el);
    });
    return () => {
      stop();
      io?.disconnect();
    };
  }, [near]);
  return [ref, near] as const;
}
