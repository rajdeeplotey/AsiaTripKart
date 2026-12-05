'use client';

import Image from '@/components/ui/Image';
import { useEffect, useRef, type CSSProperties } from 'react';
import s from './listing.module.css';

type Place = { name: string; src: string; alt: string; blur?: string; focal?: CSSProperties };

const EVERY_MS = 5000;
/** After a finger leaves the row, the row waits this long before it moves on by itself again. */
const AFTER_TOUCH_MS = 6000;

/**
 * "Popular places" below 1024px (Discover's three photos stay on desktop): one sideways row of upright 4:5 cards, about
 * 64% of the screen wide (2.3 to a row from 600px), the place's name on a small white label. It moves on by itself
 * about every 5s, only while on screen and never with "reduce motion"; a finger on it holds it, and it can be swiped.
 */
export function PlacesSlider({ places, name }: { places: Place[]; name: string }) {
  const row = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const el = row.current;
    if (!el || el.children.length < 2) return;
    const small = window.matchMedia('(max-width: 1023.98px)');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let onScreen = false;
    let heldUntil = 0;
    let touching = false;
    const step = () => {
      if (!small.matches || reduce.matches || !onScreen || touching || document.hidden || Date.now() < heldUntil) return;
      const items = [...el.children] as HTMLElement[];
      const pad = parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0;
      const at = (i: number) => items[i]!.offsetLeft - pad;
      let cur = 0;
      items.forEach((_, i) => { if (Math.abs(at(i) - el.scrollLeft) < Math.abs(at(cur) - el.scrollLeft)) cur = i; });
      const atEnd = el.scrollLeft >= el.scrollWidth - el.clientWidth - 2;
      const next = atEnd || cur >= items.length - 1 ? 0 : cur + 1;
      el.scrollTo({ left: at(next), behavior: 'smooth' });
    };
    const timer = window.setInterval(step, EVERY_MS);
    const io = new IntersectionObserver(([e]) => { onScreen = !!e?.isIntersecting; }, { threshold: 0.5 });
    io.observe(el);
    const down = () => { touching = true; };
    const up = () => { touching = false; heldUntil = Date.now() + AFTER_TOUCH_MS; };
    el.addEventListener('touchstart', down, { passive: true });
    el.addEventListener('touchend', up, { passive: true });
    el.addEventListener('touchcancel', up, { passive: true });
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointerup', up);
    return () => {
      window.clearInterval(timer);
      io.disconnect();
      el.removeEventListener('touchstart', down);
      el.removeEventListener('touchend', up);
      el.removeEventListener('touchcancel', up);
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointerup', up);
    };
  }, []);

  return (
    <div className={s.placesSlider}>
      <h3 className={s.placesHead}>{`Popular places in ${name}`}</h3>
      <ul ref={row} className={s.placesRow} aria-label={`Popular places in ${name}`} tabIndex={0}>
        {places.map((p) => (
          <li key={p.name} className={s.placeCard}>
            <Image src={p.src} alt={p.alt} fill sizes="(min-width: 600px) 42vw, 64vw" placeholder={p.blur ? 'blur' : 'empty'} blurDataURL={p.blur} style={p.focal} />
            <span className={s.placeLabel}>{p.name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
