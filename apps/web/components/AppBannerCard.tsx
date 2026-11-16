'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/**
 * The app banner card (components/AppBanner.tsx). Plays the phone animation once: when 45% of the card is in view it adds
 * `playingClass` to the card and stops observing. Everything else is CSS (app-banner.module.css); nothing re-renders.
 *
 * It first adds `js` to <html>: the offer labels are only hidden (waiting to animate in) under `.js`, so without
 * JavaScript they simply show in place. With reduced motion nothing plays; the CSS shows the final state instead.
 */
export function AppBannerCard({ className, playingClass, children }: { className: string; playingClass: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.documentElement.classList.add('js');
    const card = ref.current;
    if (!card || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting && e.intersectionRatio >= 0.44)) return;
        io.disconnect();
        // The Maldives label grows out of the bell: measure the offset between their centres once, before anything moves.
        const bell = card.querySelector<HTMLElement>('[data-anim="bell"]');
        const label = card.querySelector<HTMLElement>('[data-anim="from-bell"]');
        if (bell && label) {
          const b = bell.getBoundingClientRect();
          const l = label.getBoundingClientRect();
          label.style.setProperty('--from-x', `${(b.left + b.width / 2 - (l.left + l.width / 2)).toFixed(1)}px`);
          label.style.setProperty('--from-y', `${(b.top + b.height / 2 - (l.top + l.height / 2)).toFixed(1)}px`);
        }
        card.classList.add(playingClass);
      },
      { threshold: 0.45 },
    );
    io.observe(card);
    return () => io.disconnect();
  }, [playingClass]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
