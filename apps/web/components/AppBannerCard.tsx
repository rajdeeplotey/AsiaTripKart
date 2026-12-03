'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/**
 * The app banner card (components/AppBanner.tsx). Plays the phone animation once: when 45% of the card is in view it adds
 * `playingClass` to the card and stops observing. When every animation has finished it swaps `playingClass` for
 * `doneClass`, which holds the same final state as plain styles, so nothing stays on a separate (blurry) GPU layer.
 * Everything else is CSS (app-banner.module.css); nothing re-renders.
 *
 * It first adds `js` to <html>: the offer labels are only hidden (waiting to animate in) under `.js`, so without
 * JavaScript they simply show in place. With reduced motion nothing plays; the CSS shows the final state instead.
 */
// CSS-module class names are typed string | undefined (noUncheckedIndexedAccess).
export function AppBannerCard({ className, playingClass, doneClass, children }: { className?: string; playingClass?: string; doneClass?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.documentElement.classList.add('js');
    const card = ref.current;
    if (!card || !playingClass || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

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
        // The scrolling column has will-change: transform only while it plays; it goes back to auto when the scroll ends.
        // (Tiles inside the feed animate too; their animationend bubbles up here, so check the target.)
        const feed = card.querySelector<HTMLElement>('[data-anim="feed"]');
        feed?.addEventListener('animationend', (e) => {
          if (e.target === feed) feed.style.willChange = 'auto';
        });
        card.classList.add(playingClass);

        // At rest: once every animation (pseudo-elements included) has finished, hold the final state with plain styles.
        const anims = card.getAnimations?.({ subtree: true }) ?? [];
        if (doneClass && anims.length) {
          Promise.all(anims.map((a) => a.finished))
            .then(() => {
              card.classList.add(doneClass);
              card.classList.remove(playingClass);
            })
            .catch(() => {}); // cancelled (e.g. the page was left): nothing to settle
        }
      },
      { threshold: 0.45 },
    );
    io.observe(card);
    return () => io.disconnect();
  }, [playingClass, doneClass]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
