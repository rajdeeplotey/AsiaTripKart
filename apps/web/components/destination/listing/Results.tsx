'use client';

import Image from '@/components/ui/Image';
import { useNearScreen } from '@/hooks/useNearScreen';
import Link from 'next/link';
import { CheckCircle2, ChevronDown, LayoutGrid, List, X } from 'lucide-react';
import { useDeferredValue, useEffect, useId, useMemo, useRef, useState } from 'react';
import { STYLE_LABELS } from '@/data/destinations/styles';
import type { InclusionKey, Package, TripStyle } from '@/data/destinations/types';
import { track } from '@/lib/analytics';
import { checkContact, sendLead } from '@/lib/enquiry';
import { durationLabel, filterPackages, fromPrice, inr, packageHref, SORTS, styleCounts, type SortId } from '@/lib/trips';
import { useDest } from '../DestinationContext';
import { INCLUSION_META, PackageCard } from '../PackageCard';
import { ContactFields, EMPTY_CONTACT, type Contact } from '../ui/ContactFields';
import { Dialog } from '../ui/Dialog';
import { BuildYourOwnCard } from './BuildYourOwnCard';
import { useEdgeFades } from './EdgeFades';
import { ActiveChips, FilterBar, MobileFilters, type Category } from './Filters';
import { useListing } from './ListingState';
import u from '../ui/ui.module.css';
import s from './listing.module.css';

const FIRST_PAGE = 12;
const PAGE = 9;

/**
 * "Let us help you decide": the full-width green lead card after the 4th result. `panel`: the pale panel a themed page
 * (config.theme) shows on its own after "Why book", with the same form.
 */
export function LeadCard({ panel = false, inDialog = false, className }: { panel?: boolean; inDialog?: boolean; className?: string }) {
  const { config, img } = useDest();
  const titleId = useId();
  // The coloured block can sit on a photo (config.leadImage): a dark gradient over it, the form on a white card.
  const photo = !panel && !inDialog && config.leadImage ? img(config.leadImage) : null;
  const [c, setC] = useState<Contact>(EMPTY_CONTACT);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [ref, setRef] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = checkContact(c, true);
    setErrors(err);
    if (Object.keys(err).length) return;
    setBusy(true);
    const res = await sendLead({ kind: 'callback', source: 'listing-inline', name: c.name, countryCode: c.countryCode, mobile: c.mobile, email: c.email, consent: c.consent, company: c.company });
    setBusy(false);
    if (!res.ok) { setErrors(res.errors); return; }
    setRef(res.ref);
    track('callback_submit', { source: 'listing-inline' });
  };
  return (
    <section className={`${inDialog ? s.leadDialog : panel ? s.helpPanel : s.lead}${photo ? ` ${s.leadPhoto}` : ''}${className ? ` ${className}` : ''}`} aria-labelledby={titleId}>
      {photo && <Image src={photo.src} alt="" fill quality={90} sizes="(min-width: 1440px) 1340px, (min-width: 768px) 105vw, 1400px" className={s.leadBg} placeholder={photo.blurDataURL ? 'blur' : 'empty'} blurDataURL={photo.blurDataURL} />}
      <div className={s.leadText}>
        <p className={panel || inDialog ? u.kicker : `${u.kicker} ${u.kickerGold}`}>Not sure which trip?</p>
        <h3 id={titleId} className={s.leadTitle}>Let us help you <em>decide</em></h3>
        <p>{`Tell us how you like to travel and a ${config.name} specialist will call with two or three ideas that fit your dates and budget.`}</p>
      </div>
      {ref ? (
        <p className={s.leadDone} role="status"><CheckCircle2 aria-hidden size={22} /> Thanks! We’ll call you soon. Reference <strong>{ref}</strong></p>
      ) : (
        <form className={`${s.leadForm}${photo ? ` ${s.leadFormCard}` : ''}`} onSubmit={submit} noValidate>
          <ContactFields value={c} onChange={setC} errors={errors} tone={panel || photo || inDialog ? 'light' : 'dark'} compact />
          {errors.form && <p className={u.error} role="alert">{errors.form}</p>}
          <button type="submit" className={`${u.btn} ${panel || inDialog ? u.btnPrimary : s.leadBtn}`} disabled={busy}>{busy ? 'Sending…' : 'Get a callback'}</button>
        </form>
      )}
    </section>
  );
}

/**
 * Below 1024px, in the trips list (LeadCard stays on desktop): "Let us help you decide" as a compact strip, the title,
 * one short line and "Get help", which opens the same form in a centred pop-up; under it, how many trips follow, so the
 * list does not seem to end here.
 */
function LeadStrip({ remaining }: { remaining: number }) {
  const [open, setOpen] = useState(false);
  const titleId = useId();
  return (
    <>
      <section className={s.leadStrip} aria-labelledby={titleId}>
        <div className={s.leadStripText}>
          <h3 id={titleId}>Let us help you <em>decide</em></h3>
          <p>Free ideas from our specialists.</p>
        </div>
        <button type="button" className={`${u.btn} ${u.btnPrimary} ${s.leadStripBtn}`} onClick={() => setOpen(true)} aria-haspopup="dialog">Get help</button>
      </section>
      {remaining > 0 && <p className={s.moreBelow}>{`${remaining} more ${remaining === 1 ? 'trip' : 'trips'} below`} <span aria-hidden>↓</span></p>}
      <Dialog open={open} onClose={() => setOpen(false)} title="Let us help you decide" hideTitle variant="center" size="sm">
        <LeadCard inDialog />
      </Dialog>
    </>
  );
}

function CompareModal({ items, open, onClose }: { items: Package[]; open: boolean; onClose: () => void }) {
  const { config, img } = useDest();
  const rows: { label: string; cell: (p: Package) => React.ReactNode }[] = [
    { label: 'Duration', cell: (p) => durationLabel(p) },
    { label: 'Cities', cell: (p) => p.cities.map((c) => `${c.nights}N ${c.name}`).join(' · ') },
    { label: 'Trip type', cell: (p) => (p.tripType ? p.tripType + (p.groupSize ? ` (${p.groupSize})` : '') : '–') },
    { label: 'Hotels', cell: (p) => p.hotelsByTier[p.defaultTier]?.map((h) => `${h.name} ${h.stars}★`).join(', ') ?? '–' },
    { label: 'Inclusions', cell: (p) => (Object.keys(INCLUSION_META) as InclusionKey[]).filter((k) => p.inclusions[k]).map((k) => INCLUSION_META[k].label).join(' · ') + (p.flightsIncluded ? ' · Flights included' : ' · Flights optional') },
    { label: 'Price from', cell: (p) => <><strong>{inr(fromPrice(p))}</strong> per adult<br /><small>{p.taxes ? <>twin sharing · taxes {p.taxes}</> : 'twin sharing'}</small></> },
  ];
  return (
    <Dialog open={open} onClose={onClose} title={`Compare ${items.length} ${config.name} trips`} size="xl">
      <div className={s.compareScroll}>
        <table className={s.compareTable}>
          <thead>
            <tr>
              <th scope="col"><span className="sr-only">Detail</span></th>
              {items.map((p) => {
                const im = img(p.images[0]!);
                return (
                  <th key={p.slug} scope="col">
                    <span className={s.compareThumb}><Image src={im.src} alt="" fill sizes="220px" /></span>
                    <span className={s.compareName}>{p.title}</span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label}>
                <th scope="row">{r.label}</th>
                {items.map((p) => <td key={p.slug}>{r.cell(p)}</td>)}
              </tr>
            ))}
            <tr>
              <th scope="row"><span className="sr-only">Open</span></th>
              {items.map((p) => <td key={p.slug}><Link href={packageHref(p)} className={`${u.btn} ${u.btnPrimary} ${u.btnSm}`}>View trip</Link></td>)}
            </tr>
          </tbody>
        </table>
      </div>
    </Dialog>
  );
}

function CompareTray() {
  const { compare, setCompare } = useListing();
  const { packages, img } = useDest();
  const [open, setOpen] = useState(false);
  const items = compare.map((slug) => packages.find((p) => p.slug === slug)!).filter(Boolean);
  if (!items.length) return null;
  return (
    <>
      <div className={s.tray} role="region" aria-label="Compare trips">
        <ul>
          {items.map((p) => {
            const im = img(p.images[0]!);
            return (
              <li key={p.slug}>
                <span className={s.trayThumb}><Image src={im.src} alt="" fill sizes="56px" /></span>
                <span className={s.trayName}>{p.title}</span>
                <button type="button" aria-label={`Remove ${p.title} from compare`} onClick={() => setCompare(compare.filter((x) => x !== p.slug))}><X aria-hidden size={14} /></button>
              </li>
            );
          })}
        </ul>
        <button type="button" className={`${u.btn} ${u.btnPrimary} ${u.btnSm}`} disabled={items.length < 2} onClick={() => { setOpen(true); track('compare_open', { count: items.length }); }}>
          {items.length < 2 ? 'Pick 1 more' : `Compare (${items.length})`}
        </button>
      </div>
      <CompareModal items={items} open={open} onClose={() => setOpen(false)} />
    </>
  );
}

export function Results() {
  const { filters, update, clearAll, compare, setCompare, openQuote } = useListing();
  const { config, packages } = useDest();
  // The grid sits below the one-screen cover: the first three cards' photos turn eager once it is near (page idle).
  const [resultsRef, near] = useNearScreen<HTMLDivElement>();
  // A themed page (config.theme) shows the lead card as its own panel further down, not inside the grid; a
  // standard-layout theme (Thailand) keeps it in the grid like any other page.
  const themed = !!config.theme && config.theme.layout !== 'standard';
  const deferred = useDeferredValue(filters);
  const stale = deferred !== filters;
  const results = useMemo(() => filterPackages(deferred, packages), [deferred, packages]);
  const counts = useMemo(() => styleCounts(deferred, packages), [deferred, packages]);
  // Quick chips: the destination's styles that have at least one trip (Thailand's always show, as before).
  const chipStyles = config.slug === 'thailand' ? config.styles : config.styles.filter((st) => packages.some((p) => p.styles.includes(st)));
  const styleLabel = (st: TripStyle) => (st === 'festival' && config.festivalChip ? config.festivalChip : STYLE_LABELS[st]);
  // The same categories open the phones' filter sheet (Filters.tsx MobileFilters).
  const categories: Category[] = [{ id: null, label: 'All' }, ...chipStyles.map((st) => ({ id: st, label: styleLabel(st) }))];
  const chipsRef = useRef<HTMLUListElement>(null);
  useEdgeFades(chipsRef);
  const [shown, setShown] = useState(FIRST_PAGE);
  const [compareMode, setCompareMode] = useState(false);
  const firstNew = useRef<number | null>(null);
  // Cards per row, so the inserted cards come at the end of a row (never leaving a card alone on its row).
  const [cols, setCols] = useState(1);
  useEffect(() => {
    const q3 = window.matchMedia('(min-width: 1280px)'), q2 = window.matchMedia('(min-width: 640px)');
    const sync = () => setCols(q3.matches ? 3 : q2.matches ? 2 : 1);
    sync();
    q3.addEventListener('change', sync);
    q2.addEventListener('change', sync);
    return () => { q3.removeEventListener('change', sync); q2.removeEventListener('change', sync); };
  }, []);
  const perRow = filters.view === 'list' ? 1 : cols;
  // "After the 4th card" and "after the 8th card", moved on to the end of that row: 4/8 on 1–2 columns, 6/9 on 3.
  const leadAfter = Math.ceil(4 / perRow) * perRow - 1;
  const promoAfter = Math.max(leadAfter + perRow, Math.ceil(8 / perRow) * perRow - 1);
  const grid = useRef<HTMLDivElement>(null);

  // New results start from the first page again.
  const key = JSON.stringify({ ...deferred, view: '' });
  useEffect(() => setShown(FIRST_PAGE), [key]);
  // After "Load more", move focus to the first new card (keeps the scroll position and helps keyboard users).
  useEffect(() => {
    if (firstNew.current === null) return;
    grid.current?.querySelectorAll<HTMLElement>('[data-card] a')[firstNew.current]?.focus({ preventScroll: true });
    firstNew.current = null;
  }, [shown]);

  const visible = results.slice(0, shown);
  const items: React.ReactNode[] = [];
  visible.forEach((p, i) => {
    items.push(
      <div key={p.slug} data-card className={i >= FIRST_PAGE ? s.fadeIn : undefined}>
        <PackageCard
          pkg={p} view={filters.view} eager={near && i < 3} position={i + 1}
          compare={compareMode ? { checked: compare.includes(p.slug), disabled: compare.length >= 3, onChange: (on) => setCompare(on ? [...compare, p.slug] : compare.filter((x) => x !== p.slug)) } : undefined}
        />
      </div>,
    );
    if (i === leadAfter && !themed) items.push(<div key="lead" className={s.span}><LeadCard className={s.leadFull} /><LeadStrip remaining={results.length - i - 1} /></div>);
    if (i === promoAfter) items.push(<div key="promo" className={s.promoSpan}><BuildYourOwnCard onOpen={() => openQuote('listing-build-your-own')} /></div>);
  });
  // A destination with only a few trips never reaches those positions: the help cards follow its last trip instead.
  if (packages.length < 4 && visible.length > 0) {
    const lead = <div key="lead" className={s.span}><LeadCard className={s.leadFull} /><LeadStrip remaining={0} /></div>;
    const promo = <div key="promo" className={s.promoSpan}><BuildYourOwnCard onOpen={() => openQuote('listing-build-your-own')} /></div>;
    // On three columns the build-your-own card (two columns wide) completes a row holding one trip.
    if (themed) items.push(promo);
    else if (perRow === 3 && visible.length % 3 === 1) items.push(promo, lead);
    else items.push(lead, promo);
  }

  const chip = (id: string, label: string, n: number, on: boolean, onClick: () => void) => (
    <li key={id}>
      <button type="button" aria-pressed={on} className={`${s.chip} ${on ? s.chipOn : ''}`} disabled={!n && !on} onClick={onClick}>
        {label} <span>{n}</span>
      </button>
    </li>
  );

  // No packages yet: the destination still gets its page and enquiry form, but no grid, chips or filters.
  if (!packages.length) {
    return (
      <div className={s.results}>
        <header className={s.resultsHead}>
          <p className={u.kicker}>{`${config.name} tours`}</p>
          <h2 id="results-title" className={u.h2}><span>Choose your <em>journey</em></span><i className={u.orn} aria-hidden /></h2>
        </header>
        <div className={s.empty}>
          <h3>{`New ${config.name} trips are being added`}</h3>
          <p>Tell us what you want to see and do, and a specialist will plan it around your dates and budget, free and with no obligation.</p>
          <div className={s.emptyActions}>
            <button type="button" className={`${u.btn} ${u.btnPrimary}`} onClick={() => openQuote('listing-no-packages')}>Tell us what you want</button>
          </div>
        </div>
        {/* Every destination shows the build-your-own block, this one too (owner's request): in the trips grid's columns,
            so it has the same width as on a page with trips (two of three columns from 1280px). */}
        <div className={s.grid}><div className={s.promoSpan}><BuildYourOwnCard onOpen={() => openQuote('listing-build-your-own')} /></div></div>
        <div className={s.span}><LeadCard /></div>
      </div>
    );
  }

  return (
    <div ref={resultsRef} className={s.results}>
      <header className={s.resultsHead}>
        <p className={u.kicker}>{`${config.name} tours`}</p>
        <h2 id="results-title" className={u.h2}>
          <span>{config.resultsHeading ? <>{`${config.resultsHeading.title} `}<em>{config.resultsHeading.accent}</em></> : themed ? <>{`All ${config.name} `}<em>trips</em></> : <>Choose your <em>journey</em></>}</span>
          <i className={u.orn} aria-hidden />
        </h2>
        <div className={s.toolbar}>
          <p className={s.count} aria-live="polite"><strong>{results.length}</strong> {results.length === 1 ? 'package' : 'packages'}</p>
          {packages.length > 1 && (
            <label className={s.compareToggle}>
              <input type="checkbox" role="switch" checked={compareMode} onChange={(e) => { setCompareMode(e.target.checked); if (!e.target.checked) setCompare([]); }} />
              <span aria-hidden className={s.switch} /> Compare
            </label>
          )}
          <label className={s.sort}>
            <span className="sr-only">Sort by</span>
            {/* Phones: the control reads "Sort: <choice>" in 13.5px; the real select (16px, so iPhones do not zoom) lies
                over it, invisible, and opens the system picker (listing.module.css "Choose your journey"). */}
            <span className={s.sortFace} aria-hidden>Sort: <b>{SORTS.find((o) => o.id === filters.sort)?.label}</b><ChevronDown size={16} /></span>
            <select className={u.select} value={filters.sort} onChange={(e) => update({ sort: e.target.value as SortId })}>
              {SORTS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
            </select>
          </label>
          <div className={s.viewToggle} role="group" aria-label="Layout">
            <button type="button" aria-pressed={filters.view === 'grid'} aria-label="Grid view" onClick={() => update({ view: 'grid' }, 'replace')}><LayoutGrid aria-hidden size={18} /></button>
            <button type="button" aria-pressed={filters.view === 'list'} aria-label="List view" onClick={() => update({ view: 'list' }, 'replace')}><List aria-hidden size={18} /></button>
          </div>
          {/* Phones: the Filters button sits beside Sort (hidden from 768px, where the filter bar shows). */}
          <MobileFilters categories={categories} />
        </div>
      </header>

      <ul ref={chipsRef} className={s.chips} aria-label="Quick access">
        {chip('all', 'All', counts.all, !filters.style, () => update({ style: null }))}
        {chipStyles.map((st) => chip(st, styleLabel(st), counts[st], filters.style === st, () => update({ style: filters.style === st ? null : st })))}
      </ul>

      <div className={s.filtersRow}>
        <FilterBar />
      </div>
      <ActiveChips />

      {results.length ? (
        <div ref={grid} key={key} className={`${s.grid} ${filters.view === 'list' ? s.gridList : ''} ${stale ? s.stale : ''}`} data-view={filters.view}>
          {items}
        </div>
      ) : (
        <div className={s.empty}>
          <h3>No trips match all of those filters</h3>
          <p>Try removing a filter, or tell us what you have in mind and we’ll build it for you.</p>
          <div className={s.emptyActions}>
            <button type="button" className={`${u.btn} ${u.btnOutline}`} onClick={clearAll}>Clear all filters</button>
            <button type="button" className={`${u.btn} ${u.btnPrimary}`} onClick={() => openQuote('listing-empty')}>Get a free quote</button>
          </div>
        </div>
      )}

      {shown < results.length && (
        <div className={s.loadMore}>
          <button type="button" className={`${u.btn} ${u.btnGold}`} onClick={() => { firstNew.current = shown; setShown(shown + PAGE); }}>
            Load more ({Math.min(shown, results.length)} of {results.length})
          </button>
        </div>
      )}
      <CompareTray />
    </div>
  );
}

