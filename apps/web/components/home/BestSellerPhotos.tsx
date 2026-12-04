'use client';

import Image from '@/components/ui/Image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

/** One change about every 5 seconds, a calm 500ms slide (mobile M2). */
const EVERY_MS = 5000;
const SLIDE_MS = 500;

/**
 * Best sellers card photos on phones and tablets (below 1024px; desktop keeps its single photo with hover arrows):
 * a strip that swipes by hand (scroll snap, inside itself: it never moves the page sideways) and, for a trip with two
 * or more photos, slides on by itself about every 5 seconds with a calm 500ms slide. Each card starts at its own
 * moment (`offset`), only while it is on screen, and holds while a finger is on the card. Small dots show where you
 * are. Each photo is a link to the trip (out of the tab order: the card's title link is the one for keyboards and
 * screen readers), so a tap opens the trip, and a swipe, which the browser never turns into a click, never does.
 */
export function BestSellerPhotos({ photos, href, alt, offset }: { photos: { src: string }[]; href: string; alt: string; offset: number }) {
  const strip = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const atRef = useRef(0);
  const many = photos.length > 1;

  // Dots follow the strip, whatever moved it.
  useEffect(() => {
    const el = strip.current;
    if (!el || !many) return;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const i = Math.round(el.scrollLeft / (el.clientWidth || 1));
        if (i !== atRef.current) {
          atRef.current = i;
          setAt(i);
        }
      });
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      el.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [many]);

  // The slideshow: on screen, not held, motion allowed, phone/tablet width only.
  useEffect(() => {
    const el = strip.current;
    if (!el || !many) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const wide = window.matchMedia('(min-width: 1024px)');
    let visible = false;
    let held = false;
    let timer = 0;
    let anim = 0;
    const card = el.closest('article') ?? el;
    const slideTo = (i: number) => {
      const from = el.scrollLeft, to = i * el.clientWidth, start = performance.now();
      el.style.scrollSnapType = 'none'; // the snap would fight the slide; it comes back at the end
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / SLIDE_MS);
        const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; // ease in-out
        el.scrollLeft = from + (to - from) * e;
        if (t < 1 && !held) anim = requestAnimationFrame(step);
        else el.style.scrollSnapType = '';
      };
      anim = requestAnimationFrame(step);
    };
    const schedule = (wait: number) => {
      window.clearTimeout(timer);
      if (!visible || held || wide.matches || document.hidden) return;
      timer = window.setTimeout(() => {
        slideTo((atRef.current + 1) % photos.length);
        schedule(EVERY_MS);
      }, wait);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = !!e && e.intersectionRatio >= 0.5;
      schedule(EVERY_MS + offset);
    }, { threshold: [0, 0.5, 1] });
    io.observe(el);
    const hold = () => {
      held = true;
      cancelAnimationFrame(anim);
      el.style.scrollSnapType = '';
      window.clearTimeout(timer);
    };
    const release = () => {
      held = false;
      schedule(EVERY_MS);
    };
    const onVis = () => schedule(EVERY_MS);
    card.addEventListener('touchstart', hold, { passive: true });
    card.addEventListener('touchend', release, { passive: true });
    card.addEventListener('touchcancel', release, { passive: true });
    document.addEventListener('visibilitychange', onVis);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
      cancelAnimationFrame(anim);
      card.removeEventListener('touchstart', hold);
      card.removeEventListener('touchend', release);
      card.removeEventListener('touchcancel', release);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [many, offset, photos.length]);

  return (
    <>
      <div ref={strip} className="no-scrollbar absolute inset-0 z-[2] flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [touch-action:pan-x_pan-y]">
        {photos.map((p, k) => (
          <Link key={p.src} href={href} tabIndex={-1} aria-hidden draggable={false} className="relative block h-full w-full shrink-0 snap-start [-webkit-touch-callout:none]">
            <Image src={p.src} alt={k === 0 ? alt : ''} fill sizes="(min-width: 600px) 50vw, 100vw" className="object-cover" draggable={false} />
          </Link>
        ))}
      </div>
      {many && (
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-2.5 z-[3] flex justify-center gap-1.5">
          {photos.map((p, k) => (
            <span key={p.src} className={`h-1.5 rounded-full shadow-[0_1px_3px_rgb(0_0_0/.35)] transition-[width] duration-300 motion-reduce:transition-none ${k === at ? 'w-4 bg-white' : 'w-1.5 bg-white/70'}`} />
          ))}
        </div>
      )}
    </>
  );
}
