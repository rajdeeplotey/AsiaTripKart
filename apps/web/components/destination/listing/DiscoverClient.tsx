'use client';

import { ChevronDown } from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';
import { useMemo } from 'react';
import { cityCounts } from '@/lib/trips';
import { useDest } from '../DestinationContext';
import { DestinationMap } from '../DestinationMap';
import { useListing } from './ListingState';
import s from './listing.module.css';

/**
 * Extra paragraphs that open smoothly (grid-rows animation) behind a "Read more" button. `first`: the paragraph that
 * always shows; below 1024px it is cut to three lines until "Read more" opens the text in place (listing.module.css
 * .readWrap).
 */
export function ReadMore({ children, first }: { children: ReactNode; first?: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <>
      {first && <div className={s.readWrap} data-open={open ? '' : undefined}>{first}</div>}
      <div id={id} className={`${s.more} ${open ? s.moreOpen : ''}`} inert={!open}>
        <div>{children}</div>
      </div>
      <button type="button" className={s.moreBtn} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        {open ? 'Read less' : 'Read more'} <ChevronDown aria-hidden size={16} className={open ? s.flip : undefined} />
      </button>
    </>
  );
}

/** "Where you'll go": hover a dot for how many packages stay there; click to filter the results by that city. */
export function DiscoverMap() {
  const { filters, update, scrollToResults } = useListing();
  const { config, packages, map } = useDest();
  const MAP_CITIES = config.mapCities;
  const COUNTS = useMemo(() => cityCounts(packages), [packages]);
  // Places no package stays in yet are shown on the map but can't filter (nothing would match).
  const pick = (city: string) => {
    if (!COUNTS[city]) return;
    update({ cities: filters.cities.includes(city) ? filters.cities.filter((c) => c !== city) : [city] });
    if (!filters.cities.includes(city)) scrollToResults();
  };
  return (
    <div className={s.where}>
      <div>
        <h3 className={s.whereTitle}>Where you’ll go</h3>
        <p className={s.whereText}>{packages.length ? 'Pick a place to see the trips that stay there.' : 'The places our specialists plan trips around.'}</p>
        <ul className={s.places} aria-label="Places">
          {MAP_CITIES.map((c) => (
            <li key={c}>
              <button type="button" aria-pressed={filters.cities.includes(c)} disabled={!COUNTS[c]} onClick={() => pick(c)}>
                {c} <span>{COUNTS[c] ?? 0}</span>
              </button>
            </li>
          ))}
        </ul>
        {filters.cities.length > 0 && (
          <button type="button" className={s.whereReset} onClick={() => update({ cities: [] })}>Show all places</button>
        )}
      </div>
      {/* A destination without a map outline (see scripts/destination-maps.json) shows the list of places only. */}
      {map.path && <DestinationMap
        className={s.whereMap}
        label={`Map of ${config.mapName ?? config.name} with the places our packages visit`}
        dots={MAP_CITIES.map((c) => ({ city: c, label: `${c} · ${COUNTS[c] ?? 0} ${COUNTS[c] === 1 ? 'package' : 'packages'}`, active: filters.cities.includes(c) }))}
        onPick={pick}
      />}
    </div>
  );
}
