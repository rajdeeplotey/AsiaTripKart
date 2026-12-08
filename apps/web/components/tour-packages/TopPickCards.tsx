'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import g from '@/components/glass/glass.module.css';
import { HeartButton } from '@/components/wishlist/HeartButton';
import { inr } from '@/lib/trips';
import type { ListingTrip } from './filters';
import m from './explore-mobile.module.css';

const nights = (n: number) => `${n} ${n === 1 ? 'night' : 'nights'}`;

/**
 * The phone pages' large photo cards that scroll sideways (232 × 292): "This week's top picks" on Explore and "Ideas for
 * your first trip" on Trips. Each card: the trip's photo, a glass heart (the site's wishlist), and a glass caption with
 * place and nights, name, from-price and a white arrow. The whole card opens the trip. Glass is fitted to each photo by
 * the page (components/glass/use-photo-glass.ts). The page's root sets the --x-* colours.
 */
export function TopPickCards({ trips, idBase }: { trips: ListingTrip[]; idBase: string }) {
  return (
    <ul className={m.fc}>
      {trips.map((t, i) => {
        const nameId = `${idBase}-p${i}`;
        return (
          <li key={`${t.destination.slug}/${t.slug}`} className={m.fcard} data-photo>
            <Image src={t.image.src} alt={t.image.alt} fill sizes="232px" />
            <Link href={t.href} className={m.cover} aria-labelledby={nameId} />
            {t.wish && <span className={`${m.hb} ${m.hbBig} ${g.pill}`} data-glass="icon"><HeartButton item={t.wish} size={17} className={m.hbBtn} /></span>}
            <div className={`${m.fcap} ${g.caption}`} data-glass="caption">
              <p className={m.k}>{t.destination.name} · {nights(t.nights)}</p>
              <h3 id={nameId} className={m.nm}>{t.name}</h3>
              <div className={m.bt}>
                <span className={m.pr}>from <b>{inr(t.price)}</b></span>
                <span className={m.arrow} aria-hidden><ArrowRight size={15} strokeWidth={2.2} /></span>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
