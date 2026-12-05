'use client';

import { ChevronDown, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import type { City, TripStyle, TripType } from '@/data/destinations/types';
import { activeFilterCount, cityCounts, DURATIONS, filterPackages, INCLUSION_FILTERS, inr, priceBounds, styleCounts, TRIP_TYPES, type Filters } from '@/lib/trips';
import { STYLE_LABELS } from '@/data/destinations/styles';
import { useDest } from '../DestinationContext';
import { Dialog } from '../ui/Dialog';
import { useListing } from './ListingState';
import u from '../ui/ui.module.css';
import s from './listing.module.css';

/** City counts and price bounds of the destination's packages. */
function useFacets() {
  const { packages } = useDest();
  return useMemo(() => {
    const CITY_COUNTS = cityCounts(packages);
    return { CITY_COUNTS, CITIES: (Object.keys(CITY_COUNTS) as City[]).sort((a, b) => CITY_COUNTS[b]! - CITY_COUNTS[a]!), BOUNDS: priceBounds(packages) };
  }, [packages]);
}
const STAR_OPTIONS = [{ id: 3, label: '3★ Standard' }, { id: 4, label: '4★ Premium' }, { id: 5, label: '5★ Luxury' }];
const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

function CheckList<T extends string | number>({ legend, options, value, onChange }: { legend: string; options: { id: T; label: string; count?: number }[]; value: T[]; onChange: (v: T[]) => void }) {
  return (
    <fieldset className={s.checks}>
      <legend className="sr-only">{legend}</legend>
      {options.map((o) => (
        <label key={String(o.id)} className={s.checkRow}>
          <input type="checkbox" checked={value.includes(o.id)} onChange={() => onChange(toggle(value, o.id))} />
          <span>{o.label}</span>
          {o.count !== undefined && <small>{o.count}</small>}
        </label>
      ))}
    </fieldset>
  );
}

/** Two-thumb price range (two native range inputs, each with its own label). */
function PriceRange({ min, max, onChange }: { min: number | null; max: number | null; onChange: (min: number | null, max: number | null) => void }) {
  const { BOUNDS } = useFacets();
  const lo = min ?? BOUNDS.min, hi = max ?? BOUNDS.max;
  const step = 1000;
  const left = ((lo - BOUNDS.min) / (BOUNDS.max - BOUNDS.min)) * 100, right = ((hi - BOUNDS.min) / (BOUNDS.max - BOUNDS.min)) * 100;
  return (
    <div className={s.range}>
      <p className={s.rangeValue}>{inr(lo)} – {inr(hi)}{hi === BOUNDS.max ? '+' : ''} <small>per person</small></p>
      <div className={s.rangeTrack} style={{ '--l': `${left}%`, '--r': `${right}%` } as React.CSSProperties}>
        <input type="range" aria-label="Minimum price per person" min={BOUNDS.min} max={BOUNDS.max} step={step} value={lo}
          onChange={(e) => { const v = Math.min(Number(e.target.value), hi - step); onChange(v === BOUNDS.min ? null : v, max); }} />
        <input type="range" aria-label="Maximum price per person" min={BOUNDS.min} max={BOUNDS.max} step={step} value={hi}
          onChange={(e) => { const v = Math.max(Number(e.target.value), lo + step); onChange(min, v === BOUNDS.max ? null : v); }} />
      </div>
    </div>
  );
}

/** All filter sections for a given value; used by the desktop popovers and the mobile sheet. */
function Section({ which, f, set }: { which: string; f: Filters; set: (patch: Partial<Filters>) => void }) {
  const { CITY_COUNTS, CITIES } = useFacets();
  switch (which) {
    case 'dest': return <CheckList legend="Destinations" options={CITIES.map((c) => ({ id: c, label: c, count: CITY_COUNTS[c] }))} value={f.cities} onChange={(v) => set({ cities: v })} />;
    case 'dur': return <CheckList legend="Duration" options={DURATIONS.map((d) => ({ id: d.id as string, label: d.label }))} value={f.dur} onChange={(v) => set({ dur: v })} />;
    case 'price': return <PriceRange min={f.min} max={f.max} onChange={(min, max) => set({ min, max })} />;
    case 'type': return <CheckList<TripType> legend="Trip style" options={TRIP_TYPES.map((t) => ({ id: t, label: t === 'Group' ? 'Group tour' : t === 'Private' ? 'Private trip' : 'Customisable' }))} value={f.type} onChange={(v) => set({ type: v })} />;
    case 'hotel': return <CheckList<number> legend="Hotel category" options={STAR_OPTIONS} value={f.stars} onChange={(v) => set({ stars: v })} />;
    case 'incl': return (
      <>
        <CheckList legend="Inclusions" options={INCLUSION_FILTERS.map((i) => ({ id: i.id as string, label: i.label }))} value={f.incl} onChange={(v) => set({ incl: v })} />
        <p className={s.note}>Flights are optional on every trip: add them to your quote or book your own.</p>
      </>
    );
    default: return null;
  }
}

const SECTIONS = [
  { id: 'dest', label: 'Destinations', count: (f: Filters) => f.cities.length },
  { id: 'dur', label: 'Duration', count: (f: Filters) => f.dur.length },
  { id: 'price', label: 'Price', count: (f: Filters) => (f.min || f.max ? 1 : 0) },
  { id: 'type', label: 'Trip style', count: (f: Filters) => f.type.length },
  { id: 'hotel', label: 'Hotel category', count: (f: Filters) => f.stars.length },
  { id: 'incl', label: 'Inclusions', count: (f: Filters) => f.incl.length },
];

/** The filter sections that can match something here (catalogue trips carry no trip type or hotel tiers). */
function useSections() {
  const { packages } = useDest();
  return useMemo(() => {
    const hasType = packages.some((p) => p.tripType);
    const hasTiers = packages.some((p) => Object.keys(p.pricesByTier).length > 0);
    return SECTIONS.filter((sec) => (sec.id !== 'type' || hasType) && (sec.id !== 'hotel' || hasTiers));
  }, [packages]);
}

/** Desktop/tablet: a row of popover buttons; changes apply instantly. */
function Popover({ label, count, children }: { label: string; count: number; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); ref.current?.querySelector('button')?.focus(); } };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);
  return (
    <div ref={ref} className={s.pop}>
      <button type="button" className={`${s.popBtn} ${count ? s.popBtnOn : ''}`} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        {label}{count ? <span className={s.badgeCount}>{count}</span> : null}
        <ChevronDown aria-hidden size={16} className={open ? s.flip : undefined} />
      </button>
      {open && <div id={id} className={s.popPanel} role="group" aria-label={label}>{children}</div>}
    </div>
  );
}

export function FilterBar() {
  const { filters, update, clearAll } = useListing();
  const sections = useSections();
  return (
    <div className={s.filterBar}>
      {sections.map((sec) => (
        <Popover key={sec.id} label={sec.label} count={sec.count(filters)}>
          <Section which={sec.id} f={filters} set={(p) => update(p)} />
        </Popover>
      ))}
      {activeFilterCount(filters) > 0 && <button type="button" className={s.clearAll} onClick={clearAll}>Clear all</button>}
    </div>
  );
}

/** A category of the quick chips (Results): `id` null is "All". */
export type Category = { id: TripStyle | null; label: string };

/**
 * Phones: "Filters (n)" opens a bottom sheet; changes are drafted and applied with "Apply · Show N trips". `categories`:
 * the same categories as the quick chips, as the sheet's first group (one at a time, with their counts).
 */
export function MobileFilters({ categories }: { categories?: Category[] }) {
  const { filters, update } = useListing();
  const { packages } = useDest();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(filters);
  const n = activeFilterCount(filters);
  const results = filterPackages(draft, packages).length;
  const sections = useSections();
  const counts = useMemo(() => styleCounts(draft, packages), [draft, packages]);
  return (
    <>
      <button type="button" className={s.mobileFilterBtn} onClick={() => { setDraft(filters); setOpen(true); }}>
        <SlidersHorizontal aria-hidden size={17} /> Filters{n ? ` (${n})` : ''}
      </button>
      <Dialog
        open={open} onClose={() => setOpen(false)} title="Filter trips" variant="sheet" size="md"
        footer={
          <div className={s.sheetFoot}>
            <button type="button" className={`${u.btn} ${u.btnOutline}`} onClick={() => setDraft({ ...draft, cities: [], dur: [], min: null, max: null, type: [], stars: [], incl: [], style: null })}>Clear all</button>
            <button type="button" className={`${u.btn} ${u.btnPrimary}`} disabled={!results} onClick={() => { update({ ...draft, q: filters.q, sort: filters.sort, view: filters.view }); setOpen(false); }}>
              Apply · Show {results} {results === 1 ? 'trip' : 'trips'}
            </button>
          </div>
        }
      >
        {categories && categories.length > 1 && (
          <div className={s.sheetSection}>
            <h3>Categories</h3>
            <ul className={s.sheetChips} aria-label="Categories">
              {categories.map((c) => {
                const on = draft.style === c.id;
                const count = c.id ? counts[c.id] : counts.all;
                return (
                  <li key={c.id ?? 'all'}>
                    <button type="button" aria-pressed={on} className={`${s.chip} ${on ? s.chipOn : ''}`} disabled={!count && !on} onClick={() => setDraft({ ...draft, style: c.id })}>
                      {c.label} <span>{count}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        {sections.map((sec) => (
          <div key={sec.id} className={s.sheetSection}>
            <h3>{sec.label}</h3>
            <Section which={sec.id} f={draft} set={(p) => setDraft({ ...draft, ...p })} />
          </div>
        ))}
      </Dialog>
    </>
  );
}

/** Active filters as removable chips. */
export function ActiveChips() {
  const { filters: f, update, clearAll } = useListing();
  const { BOUNDS } = useFacets();
  const chips: { key: string; label: string; remove: () => void }[] = [
    ...(f.q ? [{ key: 'q', label: `“${f.q}”`, remove: () => update({ q: '' }) }] : []),
    ...(f.style ? [{ key: 'style', label: STYLE_LABELS[f.style], remove: () => update({ style: null }) }] : []),
    ...f.cities.map((c) => ({ key: `c-${c}`, label: c, remove: () => update({ cities: f.cities.filter((x) => x !== c) }) })),
    ...f.dur.map((d) => ({ key: `d-${d}`, label: DURATIONS.find((x) => x.id === d)!.label, remove: () => update({ dur: f.dur.filter((x) => x !== d) }) })),
    ...(f.min || f.max ? [{ key: 'price', label: `${inr(f.min ?? BOUNDS.min)} – ${inr(f.max ?? BOUNDS.max)}`, remove: () => update({ min: null, max: null }) }] : []),
    ...f.type.map((t) => ({ key: `t-${t}`, label: t, remove: () => update({ type: f.type.filter((x) => x !== t) }) })),
    ...f.stars.map((st) => ({ key: `s-${st}`, label: `${st}★ hotels`, remove: () => update({ stars: f.stars.filter((x) => x !== st) }) })),
    ...f.incl.map((i) => ({ key: `i-${i}`, label: INCLUSION_FILTERS.find((x) => x.id === i)!.label, remove: () => update({ incl: f.incl.filter((x) => x !== i) }) })),
  ];
  if (!chips.length) return null;
  return (
    <ul className={s.activeChips} aria-label="Active filters">
      {chips.map((c) => (
        <li key={c.key}>
          <button type="button" onClick={c.remove} aria-label={`Remove filter: ${c.label}`}>
            {c.label} <X aria-hidden size={14} />
          </button>
        </li>
      ))}
      <li><button type="button" className={s.clearLink} onClick={clearAll}>Clear all</button></li>
    </ul>
  );
}
