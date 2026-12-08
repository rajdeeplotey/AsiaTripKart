'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ChevronDown, LayoutGrid, List, Search, SlidersHorizontal } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import g from '@/components/glass/glass.module.css';
import { PHONE_BANNER_SIZES } from '@/components/glass/phone-sizes';
import { usePhotoGlass } from '@/components/glass/use-photo-glass';
import { useSheet } from '@/components/glass/use-sheet';
import { HeartButton } from '@/components/wishlist/HeartButton';
import { inr } from '@/lib/trips';
import {
  anyFilter, BUDGETS, LENGTHS, SORTS, topPicks,
  type BudgetId, type Category, type Choices, type LengthId, type ListingTrip, type SortId,
} from './filters';
import type { ListingPlace } from './listing-trips';
import { TopPickCards } from './TopPickCards';
import m from './explore-mobile.module.css';

// "Asia tour packages" (/tour-packages) under 1024px: the phone design "Explore" (docs/account-pages-design, design 2).
// It holds no choices of its own: TourPackagesView owns them, filters them (filters.ts) and writes the address, so the
// results and the address are exactly the desktop page's. Only the list/two-column switch and the open sheet are local.
// Every text from the catalogue is rendered as text, never as HTML.

export type ExploreStats = { trips: number; countries: number; from: number | null };

type Props = {
  c: Choices;
  results: ListingTrip[];
  /** "All trips" plus the categories that still have trips for the other choices. */
  categories: Category[];
  destinations: { slug: string; name: string }[];
  places: ListingPlace[];
  stats: ExploreStats;
  /** The homepage's first hero photo (El Nido) and its phone focus (app/tour-packages/page.tsx). Decoration: empty alt.
   *  From 1024px this view is hidden, so its sizes ask for the smallest file there. */
  banner: { src: string; position: string };
  choose: (patch: Partial<Choices>) => void;
  type: (q: string) => void;
  flush: () => void;
  clearAll: () => void;
  onHelp: (kind: 'callback' | 'quote') => void;
};

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const nights = (n: number) => plural(n, 'night', 'nights');

export function ExploreMobile({ c, results, categories, destinations, places, stats, banner, choose, type, flush, clearAll, onHelp }: Props) {
  const id = useId();
  const [view, setView] = useState<'list' | 'grid'>('list');
  const sheet = useSheet();
  const resultsRef = useRef<HTMLDivElement>(null);
  const n = results.length;
  const filtered = anyFilter(c);
  const picks = topPicks(results);

  const toResults = () => {
    resultsRef.current?.scrollIntoView({ behavior: 'auto', block: 'start' });
    resultsRef.current?.focus({ preventScroll: true });
  };

  const openSheet = () => {
    flush();
    sheet.open();
  };
  const closeSheet = sheet.close;

  // Glass on photos (components/glass/use-photo-glass.ts), refitted whenever the cards change.
  const rootRef = useRef<HTMLDivElement>(null);
  usePhotoGlass(rootRef, [view, results]);

  const countLine = `${filtered ? '' : 'All '}${plural(n, 'trip', 'trips')}${c.max ? ` under ${inr(c.max)}` : ''}`;

  return (
    <div ref={rootRef} className={m.root} data-explore-glass>
      <section className={m.ban} aria-labelledby={`${id}-h1`} data-photo>
        <Image src={banner.src} alt="" fill sizes={PHONE_BANNER_SIZES} quality={75} loading="eager" fetchPriority="high" style={{ objectPosition: banner.position }} />
        <div className={`${m.banCap} ${g.caption}`} data-glass="caption">
          <p className={m.eyb}>Explore</p>
          <h1 id={`${id}-h1`} className={m.t1}>Asia <em>tour packages</em></h1>
          <p className={m.sub}>Handpicked trips, planned around you</p>
          {stats.trips > 0 && (
            <ul className={m.gst}>
              <li className={g.pill} data-glass="pill">{plural(stats.trips, 'trip', 'trips')}</li>
              <li className={g.pill} data-glass="pill">{plural(stats.countries, 'country', 'countries')}</li>
              {stats.from != null && <li className={g.pill} data-glass="pill">from {inr(stats.from)}</li>}
            </ul>
          )}
        </div>
      </section>

      <div className={m.pad}>
        <form className={`${m.srch} ${g.control}`} role="search" aria-label="Find a tour package" onSubmit={(e) => { e.preventDefault(); flush(); toResults(); }}>
          <Search aria-hidden size={18} className={m.srchIcon} />
          <label className={m.sr} htmlFor={`${id}-q`}>Search a place or trip</label>
          <input
            id={`${id}-q`} className={m.input} type="search" placeholder="Search a place or trip" autoComplete="off" maxLength={80}
            enterKeyHint="search" value={c.q} onChange={(e) => type(e.target.value)}
          />
          <button type="button" className={m.filt} aria-haspopup="dialog" aria-label="Filters" onClick={openSheet}>
            <SlidersHorizontal aria-hidden size={17} />
          </button>
        </form>

        {places.length > 0 && (
          <ul className={m.pl} aria-label="Destinations">
            {places.map((p) => {
              const on = c.destination === p.slug;
              return (
                <li key={p.slug}>
                  <button type="button" className={m.place} aria-pressed={on} onClick={() => choose({ destination: on ? '' : p.slug })}>
                    <span className={m.placePh}>
                      {p.image ? <Image src={p.image.src} alt="" fill sizes="62px" /> : <span aria-hidden className={m.placeNo}>{p.name.slice(0, 1)}</span>}
                    </span>
                    <span className={m.placeName}>{p.name}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        <div className={`${m.stk} ${g.strip}`}>
          <nav className={`${m.cats} ${g.control}`} aria-label="Trip categories">
            <ul>
              {[{ slug: '', name: 'All trips' }, ...categories].map((cat) => (
                <li key={cat.slug || 'all'}>
                  <button type="button" className={m.cat} aria-pressed={c.category === cat.slug} onClick={() => choose({ category: cat.slug })}>
                    <span>{cat.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {picks.length > 0 && (
          <section aria-labelledby={`${id}-picks`}>
            <h2 id={`${id}-picks`} className={m.sh2}>This week&apos;s <em>top picks</em></h2>
            <TopPickCards trips={picks} idBase={id} />
          </section>
        )}

        <div ref={resultsRef} id={`${id}-results`} tabIndex={-1} className={m.results} aria-label="Tour packages">
          <div className={m.res}>
            <p className={m.count} aria-live="polite">{countLine}</p>
            <div className={m.tools}>
              <label className={m.sort}>
                <span className={m.sr}>Sort</span>
                <select value={c.sort} onChange={(e) => choose({ sort: e.target.value as SortId })}>
                  {SORTS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
                </select>
                <ChevronDown aria-hidden size={14} />
              </label>
              <div className={m.vt} role="group" aria-label="Show trips as">
                <button type="button" aria-pressed={view === 'list'} aria-label="List" onClick={() => setView('list')}><List aria-hidden size={17} /></button>
                <button type="button" aria-pressed={view === 'grid'} aria-label="Two columns" onClick={() => setView('grid')}><LayoutGrid aria-hidden size={16} /></button>
              </div>
            </div>
          </div>

          {n > 0 ? (
            <ul className={view === 'list' ? m.list : m.grid}>
              {results.map((t, i) => {
                const nameId = `${id}-t${i}`;
                return view === 'list' ? (
                  <li key={`${t.destination.slug}/${t.slug}`} className={m.rc} data-photo>
                    <span className={m.rcPh}><Image src={t.image.src} alt={t.image.alt} fill sizes="104px" /></span>
                    <div className={m.rcBody}>
                      <p className={m.k}>{t.destination.name} · {nights(t.nights)}</p>
                      <h3 id={nameId} className={m.nm}>{t.name}</h3>
                      <p className={m.rt}>{t.route}</p>
                      <div className={m.bt}>
                        <span className={m.pr}>from <b>{inr(t.price)}</b></span>
                        <span className={m.go} aria-hidden>View</span>
                      </div>
                    </div>
                    <Link href={t.href} className={m.cover} aria-labelledby={nameId} />
                    {t.wish && <span className={`${m.hb} ${m.hbList} ${g.pill}`} data-glass="icon"><HeartButton item={t.wish} size={15} className={m.hbBtn} /></span>}
                  </li>
                ) : (
                  <li key={`${t.destination.slug}/${t.slug}`} className={m.gc} data-photo>
                    <span className={m.gcPh}>
                      <Image src={t.image.src} alt={t.image.alt} fill sizes="(min-width: 600px) calc((100vw - 64px) / 3), calc((100vw - 42px) / 2)" />
                    </span>
                    <span className={`${m.gn} ${g.pill}`} data-glass="pill" aria-hidden>{nights(t.nights)}</span>
                    <div className={m.gcBody}>
                      <p className={m.k}>{t.destination.name} · {nights(t.nights)}</p>
                      <h3 id={nameId} className={m.nm}>{t.name}</h3>
                      <p className={m.pr}>from <b>{inr(t.price)}</b></p>
                    </div>
                    <Link href={t.href} className={m.cover} aria-labelledby={nameId} />
                    {t.wish && <span className={`${m.hb} ${m.hbGrid} ${g.pill}`} data-glass="icon"><HeartButton item={t.wish} size={15} className={m.hbBtn} /></span>}
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className={m.empty}>
              <h2 className={m.emptyTitle}>No trips match these choices yet</h2>
              <p className={m.helpText}>Try fewer filters, or tell us what you want and we will plan it for you.</p>
              <button type="button" className={m.big} onClick={() => onHelp('quote')}>Tell us what you want</button>
              <button type="button" className={m.link} onClick={clearAll}>Clear all</button>
            </div>
          )}

          {n > 0 && (
            <section className={m.help} aria-labelledby={`${id}-help`}>
              <h2 id={`${id}-help`} className={m.helpTitle}>Not sure which trip? Let us help you decide</h2>
              <p className={m.helpText}>Tell us your dates and budget; a specialist calls back with two or three ideas, free.</p>
              <button type="button" className={m.ink} onClick={() => onHelp('callback')}>Get a callback</button>
            </section>
          )}
        </div>
      </div>

      <dialog ref={sheet.ref} className={`${m.sheet} ${g.sheet}`} aria-labelledby={`${id}-sheet`} onClick={sheet.onClick}>
        <span className={m.grab} aria-hidden />
        <div className={m.sh}>
          <h2 id={`${id}-sheet`}>Filters</h2>
          <button type="button" className={m.link} onClick={clearAll}>Clear all</button>
        </div>
        <fieldset className={m.group}>
          <legend>Destination</legend>
          <div className={m.wrapc}>
            {destinations.map((d) => (
              <button key={d.slug} type="button" className={m.chip} aria-pressed={c.destination === d.slug} onClick={() => choose({ destination: c.destination === d.slug ? '' : d.slug })}>{d.name}</button>
            ))}
          </div>
        </fieldset>
        <fieldset className={m.group}>
          <legend>Trip length</legend>
          <div className={m.wrapc}>
            {LENGTHS.filter((o) => o.id).map((o) => (
              <button key={o.id} type="button" className={m.chip} aria-pressed={c.length === o.id} onClick={() => choose({ length: (c.length === o.id ? '' : o.id) as LengthId })}>{o.label}</button>
            ))}
          </div>
        </fieldset>
        <fieldset className={m.group}>
          <legend>Budget per person</legend>
          <div className={m.wrapc}>
            {BUDGETS.filter((o) => o.id).map((o) => (
              <button key={o.id} type="button" className={m.chip} aria-pressed={c.budget === o.id} onClick={() => choose({ budget: (c.budget === o.id ? '' : o.id) as BudgetId, max: null })}>{o.label}</button>
            ))}
          </div>
        </fieldset>
        <button type="button" className={m.big} onClick={() => closeSheet(toResults)}>
          {n === 0 ? 'No trips match yet' : `Show ${plural(n, 'trip', 'trips')}`}
        </button>
      </dialog>
    </div>
  );
}
