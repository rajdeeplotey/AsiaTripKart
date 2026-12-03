'use client';

import { useEffect } from 'react';
import { NEAR_MARGIN, whenPageIdle } from '@/hooks/useNearScreen';

/**
 * Site-wide: every lazy image (loading="lazy", next/image's default) starts loading once it comes within about 1.5
 * screens of the viewport, or within one row-width to either side inside a scrolling card row or carousel, so photos
 * have arrived by the time the visitor scrolls to them (browsers' own lazy loading waits until much closer: Safari and
 * Firefox until almost on screen). It starts only after the page has loaded and the browser is idle, so nothing below
 * the first screen competes with the first screen's photos. Images added later (sliders, themes, filters) are watched
 * as they appear. Draws nothing; changes only when a file is fetched, never what is shown.
 */
export function NearScreenImages() {
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    let io: IntersectionObserver | null = null;
    let mo: MutationObserver | null = null;
    const stop = whenPageIdle(() => {
      io = new IntersectionObserver((entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const img = e.target as HTMLImageElement;
          io?.unobserve(img);
          if (img.loading === 'lazy') img.loading = 'eager';
        }
      }, NEAR_MARGIN);
      const watch = (root: ParentNode) => root.querySelectorAll('img[loading="lazy"]').forEach((img) => io?.observe(img));
      watch(document);
      mo = new MutationObserver((records) => {
        for (const r of records) {
          if (r.type === 'attributes') {
            const t = r.target as HTMLImageElement;
            if (t.tagName === 'IMG' && t.loading === 'lazy') io?.observe(t);
            continue;
          }
          r.addedNodes.forEach((n) => {
            if (!(n instanceof Element)) return;
            if (n.matches('img[loading="lazy"]')) io?.observe(n);
            watch(n);
          });
        }
      });
      mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['loading', 'src', 'srcset'] });
    });
    return () => {
      stop();
      io?.disconnect();
      mo?.disconnect();
    };
  }, []);
  return null;
}
