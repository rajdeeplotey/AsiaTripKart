'use client';

import { useCallback, useEffect, useRef, type MouseEvent } from 'react';

/**
 * A frosted sheet that opens from the bottom (glass.module.css .sheet): a native <dialog> opened with showModal, so
 * focus stays inside and Escape closes it. Closing plays the page's "data-closing" animation (200ms, none with
 * "reduce motion"), then calls `then`. While it is open the page behind does not scroll. A tap on the dimmed page
 * closes it. Shared by the phone pages (Explore's filters, Trips' booking details).
 */
export function useSheet() {
  const ref = useRef<HTMLDialogElement>(null);

  const open = useCallback(() => {
    const d = ref.current;
    if (!d || d.open) return;
    d.removeAttribute('data-closing');
    d.showModal();
    document.documentElement.style.overflow = 'hidden';
  }, []);

  const close = useCallback((then?: () => void) => {
    const d = ref.current;
    if (!d?.open) return;
    const done = () => {
      d.removeAttribute('data-closing');
      if (d.open) d.close();
      then?.();
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return done();
    d.setAttribute('data-closing', '');
    window.setTimeout(done, 200);
  }, []);

  // However the sheet closes (Escape, a button), the page scrolls again.
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    const onClose = () => { document.documentElement.style.overflow = ''; };
    const onCancel = (e: Event) => { e.preventDefault(); close(); };
    d.addEventListener('close', onClose);
    d.addEventListener('cancel', onCancel);
    return () => { d.removeEventListener('close', onClose); d.removeEventListener('cancel', onCancel); onClose(); };
  }, [close]);

  const onClick = useCallback((e: MouseEvent<HTMLDialogElement>) => {
    if (e.target !== e.currentTarget) return;
    const r = e.currentTarget.getBoundingClientRect();
    if (e.clientY < r.top || e.clientX < r.left || e.clientX > r.right) close();
  }, [close]);

  return { ref, open, close, onClick };
}
