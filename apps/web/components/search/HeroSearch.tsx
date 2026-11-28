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
import { DestinationCombobox } from './DestinationCombobox';
import { MobileSearchSheet } from './MobileSearchSheet';
import { PopularChips } from './PopularChips';
import { FIELD_LABEL, FIELD_VALUE, fieldClass } from './SearchPanel';
import { TravellersContent, TravellersPopover } from './TravellersPopover';
import { TypewriterPlaceholder } from './TypewriterPlaceholder';
import { WhenContent, WhenPopover } from './WhenPopover';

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

export function HeroSearch({ typed }: { typed?: { word: string; ms?: number; until?: number | null } }) {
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
  const focusOnMount = useCallback((el: HTMLInputElement | null) => el?.focus(), []);

  // After mount, because the server can't read localStorage.
  useEffect(() => {
    const saved = loadLastSearch();
    if (saved) setSearch(saved);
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
    setSheet(null);
    saveLastSearch(search);
    router.push(resultsUrl(search));
  };

  const count = data?.count;
  const noPackages = !loading && count === 0;
  const hasResult = !loading && !!count;
  const primaryLabel = loading ? 'Finding packages…' : noPackages ? 'No packages yet' : hasResult ? `View ${packagesLabel(count!)}` : 'View packages';
  const priceLabel = hasResult ? `from ${formatINR(data!.minPrice)}` : '';
  const sheetFooter = loading ? 'Finding packages…' : noPackages ? 'No packages yet' : hasResult ? `Show ${packagesLabel(count!)}` : 'Show packages';
  const announcement = hasResult ? `${packagesLabel(count!)} ${priceLabel}` : noPackages ? 'No packages yet' : '';
  const highlighted = openField ?? focusedField;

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
        <span className="text-[9.5px] font-bold uppercase leading-tight tracking-[0.06em] text-[#5E564E]">{label}</span>
        <span className="truncate text-[14px] font-semibold leading-snug text-[#14110F]">{value}</span>
      </span>
    </button>
  );

  return (
    <div className="mt-3.5 text-left [font-family:var(--font-manrope)] max-md:mt-0 lg:mt-[18px]">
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

        {/* Phone search bar (below 768px): see-through glass just under the header. It opens the Where sheet; the flow
            then continues to When, Travellers and the results as before. The ::before keeps the tap area 44px+ tall. */}
        <button
          ref={phoneBar}
          type="button"
          onClick={() => setSheet('where')}
          className="relative flex h-[clamp(42px,11.3vw,48px)] w-full items-center gap-2.5 rounded-full border border-white/35 bg-white/[0.18] px-4 text-left text-[clamp(13px,3.5vw,14.5px)] text-white backdrop-blur-[6px] [--focus-ring:#FFFFFF] [text-shadow:0_1px_6px_rgba(5,41,67,0.45)] before:absolute before:inset-x-0 before:-inset-y-1 before:content-[''] md:hidden"
        >
          <Search aria-hidden size={18} strokeWidth={2.2} className="shrink-0" />
          <span className="truncate">Search destinations or trips</span>
        </button>

        {/* Tablet card (768–1023px) */}
        <div className="grid gap-1.5 rounded-2xl bg-white p-2 shadow-[0_20px_50px_rgba(0,0,0,0.28)] max-md:hidden lg:hidden">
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
        <p className="mt-2 text-center [--focus-ring:#FFFFFF] max-md:hidden">
          <Link href="/#plan-my-trip" className="inline-flex min-h-11 items-center text-[0.9375rem] font-bold text-white underline underline-offset-4 [text-shadow:0_1px_8px_rgba(8,12,10,0.7)]">
            Talk to an expert
          </Link>
        </p>
      )}

      {/* Phones offer these inside the Where sheet ("Popular destinations") instead. */}
      <div className="max-md:hidden">
        <PopularChips onPick={chooseDestination} />
      </div>

      <p aria-live="polite" className="sr-only">{announcement}</p>

      {/* Always rendered: with open={false} the sheet slides out, keeping its last content, then leaves the page. */}
      <MobileSearchSheet
        open={!!sheet}
        title={sheet ? SHEET_TITLE[sheet] : ''}
        footerLabel={sheetFooter}
        focusOnOpen={sheet !== 'where'}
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
