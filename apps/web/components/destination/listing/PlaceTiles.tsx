'use client';

import Image from 'next/image';
import { useMemo } from 'react';
import { cityCounts } from '@/lib/trips';
import { useDest } from '../DestinationContext';
import { focalStyle } from '../focal';
import { useListing } from './ListingState';
import u from '../ui/ui.module.css';
import s from './listing.module.css';

/**
 * "<Country>'s best-loved places" (themed page, config.placeTiles): arch tiles with a photo, the name in the local
 * script as decoration and one line. Places a trip stays in come first, at most six; such a tile filters the trips list
 * by that place (the Destinations filter) and scrolls to it. A place no trip stays in yet is shown without a link.
 */
export function PlaceTiles() {
  const { config, packages, img } = useDest();
  const { update, scrollToResults } = useListing();
  const counts = useMemo(() => cityCounts(packages), [packages]);
  const tiles = config.placeTiles;
  const pill = config.theme?.ornament === 'star';
  if (!tiles) return null;
  const places = config.mapCities.filter((c) => tiles[c]);
  const shown = [...places.filter((c) => counts[c]), ...places.filter((c) => !counts[c])].slice(0, 6);
  if (!shown.length) return null;
  return (
    <section className={`container-av ${s.section}`} aria-labelledby="places-title">
      <p className={u.kicker}>Where you’ll go</p>
      <h2 id="places-title" className={u.h2}><span>{`${config.name}’s best-loved `}<em>places</em></span><i className={u.orn} aria-hidden /></h2>
      <p className={u.lead}>Tap a place to see the trips that stay there.</p>
      <ul className={s.placeTiles}>
        {shown.map((c) => {
          const t = tiles[c]!;
          // A place with no photo of its own (yet) is a plain tile in the theme's dark shade with its pattern.
          const im = t.image ? img(t.image) : null;
          const n = counts[c] ?? 0;
          const label = `${n} ${n === 1 ? 'trip' : 'trips'}`;
          const inner = (
            <>
              {im && <Image src={im.src} alt="" fill sizes="(min-width: 1024px) 200px, (min-width: 640px) 33vw, 50vw" placeholder={im.blurDataURL ? 'blur' : 'empty'} blurDataURL={im.blurDataURL} style={focalStyle(im)} />}
              {t.native && <span className={s.placeNative} lang={config.nativeName?.lang} aria-hidden>{t.native}</span>}
              <b>{c}</b>
              <small>{t.line}</small>
              {/* The Dubai look shows the real trip count as a small pill; elsewhere it is for screen readers only. */}
              {n > 0 && (pill ? <i className={s.placeCount}>{label}</i> : <span className="sr-only">{`, ${label}`}</span>)}
            </>
          );
          const cls = `${s.place}${im ? '' : ` ${s.placePlain}`}`;
          return (
            <li key={c}>
              {n > 0 ? (
                <a
                  href={`?city=${encodeURIComponent(c)}#results`}
                  className={`${cls} ${s.placeLink}`}
                  onClick={(e) => { e.preventDefault(); update({ cities: [c] }); scrollToResults(); }}
                >
                  {inner}
                </a>
              ) : (
                <div className={cls}>{inner}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
