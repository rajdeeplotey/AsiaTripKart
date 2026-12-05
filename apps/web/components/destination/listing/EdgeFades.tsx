'use client';

import { useEffect, type RefObject } from 'react';

/** Marks a sideways-scrolling row with data-fade-start / data-fade-end while it has more to show on that side. */
function update(row: HTMLElement) {
  const more = row.scrollWidth - row.clientWidth > 1;
  if (more && row.scrollLeft > 1) row.dataset.fadeStart = '';
  else delete row.dataset.fadeStart;
  if (more && row.scrollLeft + row.clientWidth < row.scrollWidth - 1) row.dataset.fadeEnd = '';
  else delete row.dataset.fadeEnd;
}

/** Hook form: keeps the fade marks of `ref`'s row up to date (scroll, resize, content changes). */
export function useEdgeFades(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const row = ref.current;
    if (!row) return;
    const on = () => update(row);
    on();
    row.addEventListener('scroll', on, { passive: true });
    const ro = new ResizeObserver(on);
    ro.observe(row);
    for (const c of row.children) ro.observe(c);
    return () => {
      row.removeEventListener('scroll', on);
      ro.disconnect();
    };
  }, [ref]);
}

/**
 * Component form for rows rendered on the server: `<EdgeFades id="…" />` after the row (by its element id). The
 * stylesheet draws the fades from the data attributes, so without script nothing is marked and nothing fades.
 */
export function EdgeFades({ id }: { id: string }) {
  useEffect(() => {
    const row = document.getElementById(id);
    if (!row) return;
    const on = () => update(row);
    on();
    row.addEventListener('scroll', on, { passive: true });
    const ro = new ResizeObserver(on);
    ro.observe(row);
    return () => {
      row.removeEventListener('scroll', on);
      ro.disconnect();
    };
  }, [id]);
  return null;
}
