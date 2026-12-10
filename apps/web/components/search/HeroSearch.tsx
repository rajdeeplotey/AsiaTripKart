'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Calendar, MapPin, Search, Users, type LucideIcon } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { usePackageCount } from '@/hooks/usePackageCount';
import { formatINR } from '@/lib/content';
import {
  dateKey,
  describeTravellers,
  describeWhen,
  INITIAL_SEARCH,
  monthKey,
  packagesLabel,
  whenToMonths,
  type DestinationSuggestion,
  type SearchField,
  type SearchState,
} from '@/lib/search-types';
import { DestinationCombobox, prefetchPopular } from './DestinationCombobox';
import { MobileSearchSheet } from './MobileSearchSheet';
import { PopularChips } from './PopularChips';
import { FIELD_LABEL, FIELD_VALUE, fieldClass } from './SearchPanel';
import { TravellersContent, TravellersPopover } from './TravellersPopover';
import { TypewriterPlaceholder } from './TypewriterPlaceholder';
import { WhenContent, WhenPopover } from './WhenPopover';
import capsule from './hero-capsule.module.css';

const STORAGE_KEY = 'asia-travels:last-search';
const DESKTOP_QUERY = '(min-width: 1024px)';
/** Below 768px the hero shows the slim phone panel instead of the three-field card. */
const PHONE_QUERY = '(max-width: 767px)';
const SHEET_TITLE: Record<SearchField, string> = { where: 'Where to', when: 'When', travellers: 'Travellers' };

/** Reads the saved search, dropping anything malformed or now in the past. */
function loadLastSearch(): SearchState | null {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as SearchState | null;
    if (!saved || typeof saved.destinationText !== 'string' || !saved.when || !saved.travellers) return null;
    const now = new Date();
    if (saved.when.mode === 'months') {
      saved.when.months = saved.when.months.filter((m) => m >= monthKey(now));
    } else if (saved.when.start && saved.when.start < dateKey(now)) {
      saved.when = { mode: 'dates', start: null, end: null };
    }
    return saved;
  } catch {
    return null;
  }
}

function saveLastSearch(search: SearchState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(search));
  } catch {
    // Storage can be blocked or full; the search still works without it.
  }
}

function resultsUrl({ destinationId, destinationText, when, travellers }: SearchState) {
  const destination = destinationId ?? destinationText.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const months = whenToMonths(when);
  // Built by hand so the commas in the lists stay readable in the address bar.
  const parts = [
    destination && `destination=${destination}`,
    months.length > 0 && `months=${months.join(',')}`,
    when.mode === 'dates' && when.start && `from=${when.start}`,
    when.mode === 'dates' && when.end && `to=${when.end}`,
    `adults=${travellers.adults}`,
    travellers.children > 0 && `children=${travellers.children}`,
    travellers.children > 0 && `childAges=${travellers.childAges.join(',')}`,
    travellers.infants > 0 && `infants=${travellers.infants}`,
  ].filter(Boolean);
  return `/packages?${parts.join('&')}`;
}

/** What the search button says and does, handed to the hero so phones show the very same offer (HeroClient). */
export type SearchSummary = {
  label: string;
  price: string;
  /** The live count and lowest per-person price behind the label (null while loading or when the count failed). */
  count: number | null;
  minPrice: number | null;
  /** Where the button goes: the results page for the current search. */
  href: string;
  go: () => void;
  pick: (id: string, name: string) => void;
};

export function HeroSearch({ typed, onSummary }: { typed?: { word: string; ms?: number; until?: number | null }; onSummary?: (s: SearchSummary) => void }) {
  const router = useRouter();
  const [search, setSearch] = useState<SearchState>(INITIAL_SEARCH);
  const [openField, setOpenField] = useState<SearchField | null>(null);
  const [focusedField, setFocusedField] = useState<SearchField | null>(null);
  const [sheet, setSheet] = useState<SearchField | null>(null);
  const triggers = useRef<Partial<Record<SearchField, HTMLElement | null>>>({});
  const mobileTriggers = useRef<Partial<Record<SearchField, HTMLElement | null>>>({});
  const phoneBar = useRef<HTMLButtonElement>(null);
  // The sheet that was last closed with the close button, Escape or the backdrop: its trigger gets focus back once
  // the sheet has slid away (MobileSearchSheet onExited).
  const returnFocusTo = useRef<SearchField | null>(null);
  const { data, loading } = usePackageCount(search);
  // The typing box takes focus as the search screen mounts (in the tap, so the phone keyboard opens), without letting
  // the browser scroll the page to it.
  const focusOnMount = useCallback((el: HTMLInputElement | null) => el?.focus({ preventScroll: true }), []);
  // The search screen grows out of the hero capsule when the capsule opened it.
  const growFromBar = useRef(false);
  const growFrom = useCallback(() => {
    const from = growFromBar.current ? phoneBar.current?.getBoundingClientRect() ?? null : null;
    growFromBar.current = false;
    return from;
  }, []);
  // Set just before leaving for the results from the open search screen: the router replaces the screen's history
  // entry (so Back from the results returns to the page, not to a closed screen).
  const historyTaken = useRef(false);
  const [pressed, setPressed] = useState(false);

  // Below 1024px, as the hero leaves the screen the capsule eases a little smaller and lighter (--leave 0 → 1 over the
  // first 100px of scroll), and back on scrolling up. Written straight to the element: no re-render per frame.
  useEffect(() => {
    const bar = phoneBar.current;
    if (!bar) return;
    const small = window.matchMedia('(max-width: 1023.98px)');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0;
    const set = () => {
      raf = 0;
      const p = small.matches && !still.matches ? Math.min(1, Math.max(0, window.scrollY / 100)) : 0;
      bar.style.setProperty('--leave', p.toFixed(3));
      bar.style.scale = p > 0 ? (1 - 0.05 * p).toFixed(4) : '';
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(set); };
    set();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, []);

  // After mount, because the server can't read localStorage.
  useEffect(() => {
    const saved = loadLastSearch();
    if (saved) setSearch(saved);
  }, []);

  // Below 1024px the search screen opens with Popular destinations: load them once the page is quiet, so they are part
  // of the screen's first content rather than arriving after it.
  useEffect(() => {
    if (window.matchMedia(DESKTOP_QUERY).matches) return;
    const load = () => void prefetchPopular().catch(() => {});
    if (typeof window.requestIdleCallback !== 'function') {
      // Safari before 18 has no idle callback.
      const t = setTimeout(load, 1);
      return () => clearTimeout(t);
    }
    const id = window.requestIdleCallback(load, { timeout: 3000 });
    return () => window.cancelIdleCallback(id);
  }, []);

  const closeSheet = useCallback(() => {
    setSheet((current) => {
      returnFocusTo.current = current;
      return null;
    });
  }, []);

  const onSheetExited = useCallback(() => {
    const field = returnFocusTo.current;
    returnFocusTo.current = null;
    if (!field) return;
    // Phones: the one search bar opened the whole Where → When → Travellers flow, so focus goes back to it.
    if (window.matchMedia(PHONE_QUERY).matches) phoneBar.current?.focus();
    else mobileTriggers.current[field]?.focus();
  }, []);

  const closePopover = useCallback((returnFocus: boolean) => {
    setOpenField((current) => {
      if (current && returnFocus) triggers.current[current]?.focus();
      return null;
    });
  }, []);

  useEffect(() => {
    if (!openField) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closePopover(true);
    };
    const onPointer = (e: PointerEvent) => {
      if (!(e.target as Element).closest('[data-search-field]')) closePopover(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [openField, closePopover]);

  // Crossing to desktop width would leave a hidden sheet holding the scroll lock.
  useEffect(() => {
    const media = window.matchMedia(DESKTOP_QUERY);
    const onChange = () => setSheet(null);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const openWhen = () => {
    if (window.matchMedia(DESKTOP_QUERY).matches) {
      setOpenField('when');
      triggers.current.when?.focus();
    } else {
      setSheet('when');
    }
  };

  const chooseDestination = (id: string, name: string) => {
    setSearch((s) => ({ ...s, destinationId: id, destinationText: name }));
    openWhen();
  };

  const submit = () => {
    setOpenField(null);
    const fromSheet = sheet !== null && window.history.state?.__searchSheet;
    if (fromSheet) historyTaken.current = true;
    setSheet(null);
    saveLastSearch(search);
    if (fromSheet) router.replace(resultsUrl(search));
    else router.push(resultsUrl(search));
  };

  const count = data?.count;
  const noPackages = !loading && count === 0;
  const hasResult = !loading && !!count;
  const primaryLabel = loading ? 'Finding packages…' : noPackages ? 'No packages yet' : hasResult ? `View ${packagesLabel(count!)}` : 'View packages';
  const priceLabel = hasResult ? `from ${formatINR(data!.minPrice)}` : '';
  const sheetFooter = loading ? 'Finding packages…' : noPackages ? 'No packages yet' : hasResult ? `Show ${packagesLabel(count!)}` : 'Show packages';
  const announcement = hasResult ? `${packagesLabel(count!)} ${priceLabel}` : noPackages ? 'No packages yet' : '';
  const highlighted = openField ?? focusedField;
  // The hero's phone offer block shows this same button (its wording, count and price) and the Popular chips: one
  // source, so phones can never show a different offer from desktop.
  const actions = useRef({ submit, chooseDestination });
  actions.current = { submit, chooseDestination };
  useEffect(() => {
    onSummary?.({
      label: primaryLabel,
      price: priceLabel,
      count: hasResult ? count! : noPackages ? 0 : null,
      minPrice: hasResult ? data!.minPrice : null,
      href: resultsUrl(search),
      go: () => actions.current.submit(),
      pick: (id, name) => actions.current.chooseDestination(id, name),
    });
  }, [onSummary, primaryLabel, priceLabel, hasResult, noPackages, count, data, search]);

  const fieldEvents = (field: SearchField) => ({
    onFocus: () => setFocusedField(field),
    onBlur: (e: React.FocusEvent<HTMLDivElement>) => {
      if (e.currentTarget.contains(e.relatedTarget as Node)) return;
      setFocusedField((f) => (f === field ? null : f));
      // Tabbing out closes the popover. A click elsewhere has no related target and is handled by the outside-click listener.
      if (e.relatedTarget) setOpenField((f) => (f === field ? null : f));
    },
  });

  // A divider disappears when the field on either side of it is active.
  const divider = (field: SearchField, previous: SearchField) => `border-l ${highlighted === field || highlighted === previous ? 'border-transparent' : 'border-[#E3DDD5]'}`;

  const popupField = (field: 'when' | 'travellers', Icon: LucideIcon, label: string, value: string) => {
    const isOpen = openField === field;
    return (
      <label className={fieldClass(highlighted === field)}>
        <Icon aria-hidden size={17} strokeWidth={2} className="shrink-0 text-[#C4401A]" />
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className={FIELD_LABEL}>{label}</span>
          {/* The ::after stretches the button over the whole field, which is also what makes it a 44px+ target. */}
          <button
            ref={(el) => {
              triggers.current[field] = el;
            }}
            type="button"
            aria-expanded={isOpen}
            onClick={() => setOpenField(isOpen ? null : field)}
            className={`truncate text-left after:absolute after:inset-0 focus-visible:outline-none ${FIELD_VALUE}`}
          >
            {value}
          </button>
        </span>
      </label>
    );
  };

  const mobileField = (field: SearchField, Icon: LucideIcon, label: string, value: React.ReactNode) => (
    <button
      ref={(el) => {
        mobileTriggers.current[field] = el;
      }}
      type="button"
      onClick={() => setSheet(field)}
      className="flex min-h-[46px] w-full min-w-0 items-center gap-2 rounded-lg bg-[#F6F3EF] px-3 py-1 text-left"
    >
      <Icon aria-hidden size={16} strokeWidth={2} className="shrink-0 text-[#C4401A]" />
      <span className="flex min-w-0 flex-col">
        <span className="text-[11px] font-bold uppercase leading-tight tracking-[0.06em] text-[#5E564E]">{label}</span>
        <span className="truncate text-[14px] font-semibold leading-snug text-[#14110F]">{value}</span>
      </span>
    </button>
  );

  return (
    <div className="mt-3.5 text-left [font-family:var(--font-manrope)] max-lg:mt-0 lg:mt-[18px]">
      <form
        role="search"
        aria-label="Search packages"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="[--focus-ring:#14110F]"
      >
        {/* Desktop bar */}
        <div className="relative mx-auto hidden h-[58px] max-w-[700px] grid-cols-[1.5fr_1fr_1fr_auto] items-stretch rounded-2xl bg-white p-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.28)] lg:grid">
          <div data-search-field className="relative min-w-0" {...fieldEvents('where')}>
            <DestinationCombobox
              ref={(el) => {
                triggers.current.where = el;
              }}
              value={search.destinationText}
              open={openField === 'where'}
              active={highlighted === 'where'}
              onTextChange={(text) => setSearch((s) => ({ ...s, destinationId: null, destinationText: text }))}
              onSelect={(item: DestinationSuggestion) => chooseDestination(item.id, item.name)}
              onOpen={() => setOpenField('where')}
              onClose={() => setOpenField(null)}
              typed={typed}
            />
          </div>
          {/* In exact-dates mode the wide calendar anchors to the bar rather than this column. */}
          <div data-search-field className={`min-w-0 ${divider('when', 'where')} ${search.when.mode === 'dates' && openField === 'when' ? '' : 'relative'}`} {...fieldEvents('when')}>
            {popupField('when', Calendar, 'When', describeWhen(search.when))}
            {openField === 'when' && <WhenPopover value={search.when} onChange={(when) => setSearch((s) => ({ ...s, when }))} onDone={() => closePopover(true)} />}
          </div>
          <div data-search-field className={`relative min-w-0 ${divider('travellers', 'when')}`} {...fieldEvents('travellers')}>
            {popupField('travellers', Users, 'Travellers', describeTravellers(search.travellers))}
            {openField === 'travellers' && <TravellersPopover value={search.travellers} onChange={(travellers) => setSearch((s) => ({ ...s, travellers }))} onDone={() => closePopover(true)} />}
          </div>
          <button type="submit" className="ml-1.5 flex h-[42px] min-w-[9.5rem] flex-col items-center justify-center self-center whitespace-nowrap rounded-[0.625rem] bg-[#C4401A] px-5 text-white transition-[background-color,transform] duration-150 hover:bg-[#A8361A] active:scale-[0.98]">
            <span className="text-[13.5px] font-bold leading-tight">{primaryLabel}</span>
            {priceLabel && <span className="text-[10px] font-semibold leading-tight text-[#FFF1EB]">{priceLabel}</span>}
          </button>
        </div>

        {/* The hero search capsule (below 1024px): glass in the manner of the iOS Safari bar (hero-capsule.module.css),
            just under the header. It opens the Where screen, which grows out of it; the flow then continues to When,
            Travellers and the results as before. */}
        <button
          ref={phoneBar}
          type="button"
          data-pressed={pressed ? '' : undefined}
          onPointerDown={(e) => {
            if (e.isPrimary) setPressed(true);
            void prefetchPopular().catch(() => {});
          }}
          onPointerUp={() => setPressed(false)}
          onPointerCancel={() => setPressed(false)}
          onPointerLeave={() => setPressed(false)}
          onClick={() => {
            growFromBar.current = true;
            setSheet('where');
          }}
          className={`${capsule.capsule} [--focus-ring:#FFFFFF] lg:hidden`}
        >
          <Search aria-hidden size={17} strokeWidth={2.2} />
          <span className="truncate">Search destinations or trips</span>
        </button>

        {/* Tablet card (768–1023px) */}
        {/* The former tablet search card: not shown (below 1024px the hero uses the phone search bar, prompt C5). */}
        <div className="hidden gap-1.5 rounded-2xl bg-white p-2 shadow-[0_20px_50px_rgba(0,0,0,0.28)]">
          {mobileField(
            'where',
            MapPin,
            'Where to',
            <>
              {search.destinationText}
              {!search.destinationText && <span className="sr-only">Search destinations</span>}
              <TypewriterPlaceholder active={!search.destinationText} paused={!!sheet} word={typed?.word} wordMs={typed?.ms} wordUntil={typed?.until} className="block text-[14px]" />
            </>,
          )}
          <div className="grid grid-cols-2 gap-1.5">
            {mobileField('when', Calendar, 'When', describeWhen(search.when))}
            {mobileField('travellers', Users, 'Travellers', describeTravellers(search.travellers))}
          </div>
          <button type="submit" className="flex h-[46px] items-center justify-center gap-1 whitespace-nowrap rounded-lg bg-[#C4401A] px-3 text-[14px] font-bold text-white transition-[background-color,transform] duration-150 hover:bg-[#A8361A] active:scale-[0.98]">
            {primaryLabel}
            {priceLabel && <span className="font-semibold text-[#FFF1EB] max-[359px]:hidden">· {priceLabel}</span>}
          </button>
        </div>
      </form>

      {noPackages && (
        <p className="mt-2 text-center [--focus-ring:#FFFFFF] max-lg:hidden">
          <Link href="/#plan-my-trip" className="inline-flex min-h-11 items-center text-[0.9375rem] font-bold text-white underline underline-offset-4 [text-shadow:0_1px_8px_rgba(8,12,10,0.7)]">
            Talk to an expert
          </Link>
        </p>
      )}

      {/* Phones offer these inside the Where sheet ("Popular destinations") instead. */}
      <div className="max-lg:hidden">
        <PopularChips onPick={chooseDestination} />
      </div>

      <p aria-live="polite" className="sr-only">{announcement}</p>

      {/* Always rendered: with open={false} the sheet slides out, keeping its last content, then leaves the page. */}
      <MobileSearchSheet
        open={!!sheet}
        title={sheet ? SHEET_TITLE[sheet] : ''}
        footerLabel={sheetFooter}
        focusOnOpen={sheet !== 'where'}
        growFrom={growFrom}
        historyTaken={historyTaken}
        onClose={closeSheet}
        onSubmit={submit}
        onExited={onSheetExited}
      >
          {sheet === 'where' && (
            <DestinationCombobox
              inline
              open
              ref={focusOnMount}
              value={search.destinationText}
              onTextChange={(text) => setSearch((s) => ({ ...s, destinationId: null, destinationText: text }))}
              onSelect={(item) => {
                setSearch((s) => ({ ...s, destinationId: item.id, destinationText: item.name }));
                setSheet('when');
              }}
              onOpen={() => {}}
              onClose={closeSheet}
              typed={typed}
            />
          )}
          {sheet === 'when' && <WhenContent stacked value={search.when} onChange={(when) => setSearch((s) => ({ ...s, when }))} />}
          {sheet === 'travellers' && <TravellersContent value={search.travellers} onChange={(travellers) => setSearch((s) => ({ ...s, travellers }))} />}
      </MobileSearchSheet>
    </div>
  );
}
