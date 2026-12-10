'use client';

import Image from '@/components/ui/Image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

/**
 * Best sellers card photos on phones and tablets (below 1024px; desktop keeps its single photo with hover arrows):
 * a strip that swipes by hand (scroll snap, inside itself: it never moves the page sideways). "Still" (10 Dec 2026):
 * the photos never move by themselves. Small dots show where you are. Each photo is a link to the trip (out of the tab order: the card's title link is the one for keyboards and
 * screen readers), so a tap opens the trip, and a swipe, which the browser never turns into a click, never does.
 */
export function BestSellerPhotos({ photos, href, alt }: { photos: { src: string }[]; href: string; alt: string }) {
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
