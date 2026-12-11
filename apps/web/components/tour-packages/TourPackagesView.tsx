'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { inr } from '@/lib/trips';
import { ExploreMobile, type ExploreStats } from './ExploreMobile';
import { HelpDialog } from './HelpDialog';
import type { ListingPlace } from './listing-trips';
import {
  anyFilter, applyChoices, BUDGETS, LENGTHS, NO_CHOICES, parseChoices, SORTS, toQuery,
  type BudgetId, type Category, type Choices, type LengthId, type ListingTrip, type SortId,
} from './filters';
import s from './tour-packages.module.css';

// "Asia tour packages" (/tour-packages). The choices live in the page address: changing one updates the cards at
// once and rewrites the address (history.replaceState for typing, pushState for everything else, so Back steps
// through choices and a copied address opens the same view). Nothing typed is ever inserted as HTML.

/** The address's query, as useSearchParams().toString() gave it; it changes with Back and Forward (popstate). */
const readAddress = () => new URLSearchParams(window.location.search).toString();
const onAddress = (changed: () => void) => {
  window.addEventListener('popstate', changed);
  return () => window.removeEventListener('popstate', changed);
};

/** Desktop (1024px+) or not; null in the server render and while hydrating (then both views are there, as the server
 *  sent them). After that only the view this screen shows is made: on a phone the desktop list (hidden there) is not
 *  built at all, which halves the work of opening Explore. Crossing 1024px makes the other view. */
const WIDE = '(min-width: 1024px)';
const onWidth = (changed: () => void) => {
  const q = window.matchMedia(WIDE);
  q.addEventListener('change', changed);
  return () => q.removeEventListener('change', changed);
};

type Props = {
  trips: ListingTrip[];
  categories: Category[];
  destinations: { slug: string; name: string }[];
  initial: Choices;
  /** Phones: the round place photos and the banner's numbers (ExploreMobile). */
  places: ListingPlace[];
  stats: ExploreStats;
  banner: { src: string; position: string };
};

// From 1024px the page below is unchanged; under 1024px it is hidden and ExploreMobile shows the same choices, results
// and address in the phone design (docs/account-pages-design, "Explore" design 2). One state, one filter: both views
// always agree.
export function TourPackagesView({ trips, categories, destinations, initial, places, stats, banner }: Props) {
  const [c, setC] = useState<Choices>(initial);
  const [dialog, setDialog] = useState<'' | 'callback' | 'quote'>('');
  const known = useMemo(() => ({ destinations: destinations.map((d) => d.slug), categories: categories.map((x) => x.slug) }), [destinations, categories]);
  const lastWritten = useRef(toQuery(initial));
  const typing = useRef<number | undefined>(undefined);
  const results = useRef<HTMLDivElement>(null);
  const id = useId();

  // Back and Forward (and links to this page with other choices): the address leads, the page follows. Read from the
  // address itself, not useSearchParams(): /tour-packages is built ahead, and that hook would make the whole list
  // render in the browser only. In the server render the address is the choices the page was made with.
  const addr = useSyncExternalStore(onAddress, readAddress, () => toQuery(initial));
  const wide = useSyncExternalStore<boolean | null>(onWidth, () => window.matchMedia(WIDE).matches, () => null);
  useEffect(() => {
    if (addr === lastWritten.current) return;
    const next = parseChoices(new URLSearchParams(addr), known);
    lastWritten.current = toQuery(next);
    setC(next);
  }, [addr, known]);

  const write = (next: Choices, mode: 'push' | 'replace') => {
    const q = toQuery(next);
    if (q === lastWritten.current) return;
    lastWritten.current = q;
    const url = q ? `${window.location.pathname}?${q}` : window.location.pathname;
    if (mode === 'push') window.history.pushState(null, '', url);
    else window.history.replaceState(null, '', url);
  };

  const choose = (patch: Partial<Choices>) => {
    const next = { ...c, ...patch };
    setC(next);
    window.clearTimeout(typing.current);
    write(next, 'push');
  };

  const type = (q: string) => {
    const next = { ...c, q: q.slice(0, 80) };
    setC(next);
    window.clearTimeout(typing.current);
    typing.current = window.setTimeout(() => write(next, 'replace'), 400);
  };

  const clearAll = () => choose({ ...NO_CHOICES, sort: c.sort });

  const view = useMemo(() => applyChoices(trips, categories, c), [trips, categories, c]);
  const n = view.results.length;
  const filtered = anyFilter(c);

  const toResults = (e: React.FormEvent) => {
    e.preventDefault();
    window.clearTimeout(typing.current);
    write(c, 'replace');
    results.current?.scrollIntoView({ behavior: 'auto', block: 'start' });
    results.current?.focus({ preventScroll: true });
  };

  // Phones: write the typed search now (the search key or the filter sheet), instead of after the typing pause.
  const flush = () => {
    window.clearTimeout(typing.current);
    write(c, 'replace');
  };

  return (
    <>
    <div className={s.page}>
      {wide !== false && <div className={s.desk}>
      <div className={s.wrap}>
        <header className={s.top}>
          <span className={s.bar} aria-hidden />
          <p className={s.kicker}>Tour packages 2026–27</p>
          <h1 className={s.h1}>Asia tour packages</h1>
          <p className={s.lead}>Handpicked trips, planned by specialists and fully customisable.</p>

          <form className={s.search} role="search" aria-label="Find a tour package" onSubmit={toResults}>
            <div className={`${s.field} ${s.fieldSearch}`}>
              <label className={s.label} htmlFor={`${id}-q`}>Search</label>
              <input id={`${id}-q`} className={s.control} type="search" placeholder="Country, city or trip" autoComplete="off" maxLength={80} value={c.q} onChange={(e) => type(e.target.value)} />
            </div>
            <div className={`${s.field} ${s.fieldDest}`}>
              <label className={s.label} htmlFor={`${id}-d`}>Destination</label>
              <select id={`${id}-d`} className={s.control} value={c.destination} onChange={(e) => choose({ destination: e.target.value })}>
                <option value="">All destinations</option>
                {destinations.map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}
              </select>
            </div>
            <div className={`${s.field} ${s.fieldLen}`}>
              <label className={s.label} htmlFor={`${id}-l`}>Trip length</label>
              <select id={`${id}-l`} className={s.control} value={c.length} onChange={(e) => choose({ length: e.target.value as LengthId })}>
                {LENGTHS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
              </select>
            </div>
            <div className={`${s.field} ${s.fieldBudget}`}>
              <label className={s.label} htmlFor={`${id}-b`}>Budget per person</label>
              <select id={`${id}-b`} className={s.control} value={c.budget} onChange={(e) => choose({ budget: e.target.value as BudgetId, max: null })}>
                {BUDGETS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
              </select>
            </div>
            <button type="submit" className={`${s.yellowBtn} ${s.searchBtn}`}>Search</button>
          </form>
        </header>
      </div>

      <div className={s.catRow}>
        <div className={`${s.wrap} ${s.catInner}`}>
          <nav className={s.cats} aria-label="Trip categories">
            <ul>
              {[{ slug: '', name: 'All trips' }, ...view.categories].map((cat) => (
                <li key={cat.slug || 'all'}>
                  <button type="button" className={s.cat} aria-pressed={c.category === cat.slug} onClick={() => choose({ category: cat.slug })}>
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
          <div className={s.tools}>
            <p className={s.count} aria-live="polite">
              {n} {n === 1 ? 'package' : 'packages'}{c.max ? ` under ${inr(c.max)}` : ''}
            </p>
            {filtered && <button type="button" className={s.textLink} onClick={clearAll}>Clear all</button>}
            <label className={s.sort}>
              <span className={s.sortLabel}>Sort</span>
              <select className={s.sortSelect} value={c.sort} onChange={(e) => choose({ sort: e.target.value as SortId })}>
                {SORTS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
              </select>
            </label>
          </div>
        </div>
      </div>

      <div className={s.wrap}>
        <div ref={results} id="results" tabIndex={-1} className={s.results} aria-label="Tour packages">
          {n > 0 ? (
            <>
              <ul className={s.grid}>
                {view.results.map((t, i) => (
                  <li key={`${t.destination.slug}/${t.slug}`}>
                    <Link href={t.href} className={s.card}>
                      <span className={s.photo}>
                        <Image src={t.image.src} alt={t.image.alt} fill sizes="(max-width: 1023.98px) 1px, (min-width: 1272px) 397px, calc((100vw - 80px) / 3)" priority={i < 3} />
                      </span>
                      <span className={s.body}>
                        <span className={s.cardLabel}>{t.destination.name} · {t.nights} {t.nights === 1 ? 'night' : 'nights'}</span>
                        <span className={s.cardName}>{t.name}</span>
                        <span className={s.route}>{t.route}</span>
                        <span className={s.bottom}>
                          <span className={s.priceBox}>
                            <span className={s.from}>From, per person</span>
                            <span className={s.price}>{inr(t.price)}</span>
                          </span>
                          <span className={`${s.yellowBtn} ${s.viewBtn}`} aria-hidden>View trip</span>
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <section className={s.help} aria-labelledby={`${id}-help`}>
                <div>
                  <h2 id={`${id}-help`} className={s.helpTitle}>Not sure which trip? Let us help you decide</h2>
                  <p className={s.helpText}>Tell us your dates and budget; a specialist calls back with two or three ideas, free.</p>
                </div>
                <button type="button" className={s.inkBtn} onClick={() => setDialog('callback')}>Get a callback</button>
              </section>
            </>
          ) : (
            <div className={s.empty}>
              <h2 className={s.emptyTitle}>No trips match these choices yet</h2>
              <p className={s.helpText}>Try fewer filters, or tell us what you want and we will plan it for you.</p>
              <div className={s.emptyActions}>
                <button type="button" className={`${s.yellowBtn} ${s.emptyBtn}`} onClick={() => setDialog('quote')}>Tell us what you want</button>
                <button type="button" className={s.textLink} onClick={clearAll}>Clear all</button>
              </div>
            </div>
          )}
        </div>
      </div>
      </div>}

      <HelpDialog kind={dialog} onClose={() => setDialog('')} />
    </div>
    {wide !== true && <ExploreMobile
      c={c}
      results={view.results}
      categories={view.categories}
      destinations={destinations}
      places={places}
      stats={stats}
      banner={banner}
      choose={choose}
      type={type}
      flush={flush}
      clearAll={clearAll}
      onHelp={(kind) => setDialog(kind)}
    />}
    </>
  );
}
