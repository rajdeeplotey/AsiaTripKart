'use client';

import Image from '@/components/ui/Image';
import type { CSSProperties } from 'react';
import { captionStyle } from './caption-strength';
import s from './listing.module.css';

type Place = { name: string; src: string; alt: string; blur?: string; focal?: CSSProperties };

/**
 * "Popular places" below 1024px (Discover's three photos stay on desktop): one sideways row of upright 4:5 cards, about
 * 64% of the screen wide (2.3 to a row from 600px), the place's name in the shared glass caption (listing.module.css
 * .glassCaption). "Still" (10 Dec 2026): the row never moves by itself; it is swiped by hand.
 */
export function PlacesSlider({ places, name }: { places: Place[]; name: string }) {
  return (
    <div className={s.placesSlider}>
      <h3 className={s.placesHead}>{`Popular places in ${name}`}</h3>
      <ul className={s.placesRow} aria-label={`Popular places in ${name}`} tabIndex={0}>
        {places.map((p) => (
          <li key={p.name} className={s.placeCard}>
            <Image src={p.src} alt={p.alt} fill sizes="(min-width: 600px) 42vw, 64vw" placeholder={p.blur ? 'blur' : 'empty'} blurDataURL={p.blur} style={p.focal} />
            <span className={s.glassCaption} style={captionStyle(p.src)}>{p.name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
