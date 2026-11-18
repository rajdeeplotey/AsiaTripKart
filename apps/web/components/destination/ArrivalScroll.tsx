'use client';

import { useLayoutEffect } from 'react';

/**
 * Finishes the scroll of a navigation that shows a loading skeleton (rendered only by the destination loading.tsx files).
 *
 * Next.js applies a navigation's scroll once, and with a loading.tsx it can apply it to the skeleton: the new page then
 * opens part-way down (the old scroll position, clamped to the short skeleton), and a #hash target that isn't in the
 * skeleton is never reached. So: without a hash, go to the top now; with one, scroll to that element as soon as the
 * real page puts it in the DOM. Stops if the visitor scrolls, the URL changes, or after 10s. Back/forward navigations
 * come from the router cache without a skeleton, so their restored position is left alone.
 */
export function ArrivalScroll() {
  useLayoutEffect(() => {
    const hash = decodeURIComponent(window.location.hash.slice(1));
    // Instant, like Next's own navigation scroll (the site sets scroll-behavior: smooth on <html>).
    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      return;
    }
    const path = window.location.pathname;
    const started = performance.now();
    const root = document.getElementById('main') ?? document.body;
    const stop = () => {
      mo.disconnect();
      for (const t of ['wheel', 'touchstart', 'keydown'] as const) window.removeEventListener(t, stop);
    };
    const check = () => {
      if (window.location.pathname !== path || performance.now() - started > 10_000) return stop();
      const el = document.getElementById(hash);
      if (!el) return;
      stop();
      requestAnimationFrame(() => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
    };
    // Not tied to this component's lifetime: the skeleton unmounts exactly when the target arrives.
    const mo = new MutationObserver(check);
    mo.observe(root, { childList: true, subtree: true });
    for (const t of ['wheel', 'touchstart', 'keydown'] as const) window.addEventListener(t, stop, { passive: true, once: true });
    check();
  }, []);
  return null;
}
