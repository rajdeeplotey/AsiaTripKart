'use client';

import Image from 'next/image';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { heroSlides } from '@/lib/content';
import { photo } from '@/lib/images';
import { MOVE_EASE, MOVE_MS, readHeroSlide, ROTATE_MS, SMALL_MOVE_EASE, SMALL_MOVE_MS, SMALL_OUT_SHIFT } from '@/components/home/hero-motion';
import s from './account.module.css';

/**
 * The Account page's background (docs/account-pages-design "Account", Gentle): the home hero photos as soft colour only.
 * - Each photo is fetched tiny (64px wide) and scaled up behind a 38px blur, so it cannot be recognised and the phone
 *   never blurs a full-size photo. Drawn larger than the screen, so no edge shows. A light cream veil on top.
 * - The slides change like the home hero on phones (components/home/hero-motion.ts): every 6s, the new one comes in
 *   from the right while the old one moves 16% to the left, 350ms.
 * - Starts on the slide last seen on the home hero (this tab), else the first. Pauses while the tab is hidden.
 *   "Reduce motion": one still slide.
 * Shown after the page has loaded (the slide number lives in this tab only), fading in over the cream page.
 *
 * `desk`: the desktop account window's background (Part 6): the same photos behind a 72px blur, changing with the
 * desktop hero's own slide-over (MOVE_MS, MOVE_EASE). `className` places it (the header keeps one behind the window).
 */
export function HeroColour({ desk = false, className = '' }: { desk?: boolean; className?: string }) {
  const n = heroSlides.length;
  const [cur, setCur] = useState<number | null>(null);
  const [prev, setPrev] = useState<number | null>(null);
  const layers = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => setCur(readHeroSlide(n)), [n]);

  // Autoplay, paused while the tab is hidden; none with "reduce motion".
  useEffect(() => {
    if (cur === null || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let timer: number | undefined;
    const arm = () => {
      window.clearTimeout(timer);
      if (document.visibilityState === 'hidden') return;
      timer = window.setTimeout(() => {
        setPrev(cur);
        setCur((cur + 1) % n);
      }, ROTATE_MS);
    };
    arm();
    document.addEventListener('visibilitychange', arm);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', arm);
    };
  }, [cur, n]);

  // The push: transform only; when it ends the old slide is hidden and nothing keeps a transform.
  useLayoutEffect(() => {
    if (cur === null || prev === null) return;
    const inEl = layers.current[cur];
    const outEl = layers.current[prev];
    const t: KeyframeAnimationOptions = desk ? { duration: MOVE_MS, easing: MOVE_EASE } : { duration: SMALL_MOVE_MS, easing: SMALL_MOVE_EASE };
    inEl?.animate([{ transform: 'translateX(100%)' }, { transform: 'none' }], t);
    const out = outEl?.animate([{ transform: 'none' }, { transform: `translateX(-${SMALL_OUT_SHIFT}%)` }], t);
    const done = () => setPrev(null);
    if (out) out.onfinish = done;
    else done();
    return () => {
      if (out) out.onfinish = null;
    };
  }, [cur, prev, desk]);

  return (
    <div aria-hidden className={`${s.bg} ${className}`} data-on={cur !== null || undefined}>
      {cur !== null &&
        heroSlides.map((slide, i) => {
          const p = photo(slide.photo);
          return (
            <div
              key={slide.photo}
              ref={(el) => {
                layers.current[i] = el;
              }}
              className={s.layer}
              data-show={i === cur || i === prev || undefined}
              data-top={i === cur || undefined}
            >
              <Image src={p.src} alt="" width={64} height={Math.round((64 * p.height) / p.width)} quality={75} loading={i === cur ? 'eager' : 'lazy'} className={desk ? s.tinyDesk : s.tiny} />
            </div>
          );
        })}
    </div>
  );
}
