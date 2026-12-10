'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Heart, MapPin, Search } from 'lucide-react';
import { forwardRef, useEffect, useId, useState } from 'react';
import { packagesLabel, type DestinationSuggestion, type DestinationType } from '@/lib/search-types';
import { FIELD_LABEL, FIELD_VALUE, fieldClass, SearchPanel } from './SearchPanel';
import { TypewriterPlaceholder } from './TypewriterPlaceholder';

const DEBOUNCE_MS = 150;

async function suggest(query: string, signal?: AbortSignal) {
  const res = await fetch(`/api/destinations/suggest?q=${encodeURIComponent(query)}`, { signal });
  if (!res.ok) throw new Error(`Suggest request failed: ${res.status}`);
  return ((await res.json()) as { items: DestinationSuggestion[] }).items;
}

/** Popular destinations (the list for an empty query), kept for the visit once loaded. */
let popular: DestinationSuggestion[] | null = null;
let popularLoad: Promise<DestinationSuggestion[]> | null = null;

/** Loads Popular destinations ahead of time (the search screen then opens with them, not half a second later). */
export function prefetchPopular(signal?: AbortSignal): Promise<DestinationSuggestion[]> {
  if (popular) return Promise.resolve(popular);
  if (!popularLoad) {
    popularLoad = suggest('').then(
      (items) => (popular = items),
      (err: unknown) => {
        popularLoad = null;
        throw err;
      },
    );
  }
  if (!signal) return popularLoad;
  // A caller that gives up (closes the screen) only stops waiting; the shared load carries on.
  return new Promise((resolve, reject) => {
    signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')), { once: true });
    popularLoad!.then(resolve, reject);
  });
}
const TYPE_LABEL: Record<DestinationType, string> = { country: 'Country', region: 'Region', 'trip-style': 'Trip style' };

function Highlighted({ text, query }: { text: string; query: string }) {
  const q = query.trim().toLowerCase();
  const at = q ? text.toLowerCase().indexOf(q) : -1;
  if (at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <strong className="font-bold text-[#A8361A]">{text.slice(at, at + q.length)}</strong>
      {text.slice(at + q.length)}
    </>
  );
}

function SuggestionRow({ item, query, id, active, onHover, onPick }: { item: DestinationSuggestion; query: string; id: string; active: boolean; onHover: () => void; onPick: () => void }) {
  const Icon = item.type === 'trip-style' ? Heart : MapPin;
  return (
    <li
      id={id}
      role="option"
      aria-selected={active}
      // Real movement only: when the page scrolls, a row sliding under a still pointer must not steal the keyboard highlight.
      onMouseMove={(e) => {
        if (e.movementX || e.movementY) onHover();
      }}
      onMouseDown={(e) => e.preventDefault()} // keeps focus in the input until the click lands
      onClick={onPick}
      className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-[0.625rem] px-3 py-2.5 ${active ? 'bg-[#FBEDE7]' : ''}`}
    >
      {item.imageUrl ? (
        <Image src={item.imageUrl} alt="" width={40} height={40} className="h-10 w-10 shrink-0 rounded-lg object-cover" />
      ) : (
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#F6F3EF] text-[#5E564E]">
          <Icon aria-hidden size={18} />
        </span>
      )}
      <span className="min-w-0">
        <span className="block text-[0.9375rem] font-bold leading-snug text-[#14110F]">
          <Highlighted text={item.name} query={query} />
        </span>
        <span className="block text-[0.8125rem] leading-snug text-[#5E564E]">
          {TYPE_LABEL[item.type]} · {packagesLabel(item.packageCount)}
        </span>
      </span>
    </li>
  );
}

/** WHERE TO field and typeahead. `inline` is the mobile sheet layout, with the list in the page flow rather than floating. */
export const DestinationCombobox = forwardRef<
  HTMLInputElement,
  {
    value: string;
    open: boolean;
    active?: boolean;
    inline?: boolean;
    onTextChange: (text: string) => void;
    onSelect: (item: DestinationSuggestion) => void;
    onOpen: () => void;
    onClose: () => void;
    typed?: { word: string; ms?: number; until?: number | null };
  }
>(function DestinationCombobox({ value, open, active = false, inline = false, onTextChange, onSelect, onOpen, onClose, typed }, ref) {
  // Popular destinations (the empty query) may be known already (prefetchPopular), so the search screen opens with them.
  const [items, setItems] = useState<DestinationSuggestion[] | null>(() => (open && !value.trim() ? popular : null));
  const [highlight, setHighlight] = useState(-1);
  const [focused, setFocused] = useState(false);
  const animating = !value && !focused;
  const baseId = useId();
  const listId = `${baseId}-list`;
  const headingId = `${baseId}-heading`;
  const query = value.trim();

  // Reset on a new query or reopening, not on new results, so a late response can't wipe the visitor's arrow-key choice.
  useEffect(() => setHighlight(-1), [query, open]);

  useEffect(() => {
    if (!open) return;
    if (!query && popular) {
      setItems(popular);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(
      async () => {
        try {
          const items = query ? await suggest(query, controller.signal) : await prefetchPopular(controller.signal);
          setItems(items);
        } catch {
          if (!controller.signal.aborted) setItems([]);
        }
      },
      query ? DEBOUNCE_MS : 0,
    );
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, open]);

  const hasList = open && !!items && items.length > 0;
  const noResults = open && !!items && items.length === 0 && !!query;
  const optionId = (i: number) => `${baseId}-option-${i}`;

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      if (open && !inline) {
        e.stopPropagation();
        onClose();
      }
      return;
    }
    if (!hasList) {
      if (e.key === 'ArrowDown') onOpen();
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const last = items.length - 1;
      setHighlight((h) => (e.key === 'ArrowDown' ? (h >= last ? 0 : h + 1) : h <= 0 ? last : h - 1));
    } else if ((e.key === 'Enter' || (e.key === 'Tab' && !e.shiftKey)) && highlight >= 0) {
      e.preventDefault();
      onSelect(items[highlight]!);
    }
  };

  const panelBody = (
    <>
      {hasList && !query && <p id={headingId} className="px-3 pb-1 pt-2 text-[0.75rem] font-bold uppercase tracking-[0.06em] text-[#5E564E]">Popular destinations</p>}
      {hasList && (
        <ul id={listId} role="listbox" aria-label={query ? 'Destination suggestions' : undefined} aria-labelledby={query ? undefined : headingId}>
          {items.map((item, i) => (
            <SuggestionRow key={item.id} item={item} query={query} id={optionId(i)} active={i === highlight} onHover={() => setHighlight(i)} onPick={() => onSelect(item)} />
          ))}
        </ul>
      )}
      {noResults && (
        <div className="px-3 py-2 text-[0.9375rem] text-[#14110F]">
          <p>No matches for &ldquo;{query}&rdquo;. Try a country or region.</p>
          <Link href="/#plan-my-trip" onClick={onClose} className="mt-1 inline-flex min-h-11 items-center font-bold text-[#A8361A] underline">Talk to an expert</Link>
        </div>
      )}
    </>
  );

  // The animated text overlays the input rather than driving its placeholder, which would flicker and spam screen readers.
  const input = (className: string, placeholderSize: string) => (
    <span className="relative block">
      <input
        ref={ref}
        type="text"
        role="combobox"
        autoComplete="off"
        aria-label="Where to"
        aria-expanded={hasList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={hasList && highlight >= 0 ? optionId(highlight) : undefined}
        value={value}
        placeholder="Search destinations"
        onChange={(e) => {
          onTextChange(e.target.value);
          if (!open) onOpen();
        }}
        onFocus={() => {
          setFocused(true);
          onOpen();
        }}
        onBlur={() => setFocused(false)}
        onClick={onOpen}
        onKeyDown={onKeyDown}
        className={`block w-full min-w-0 bg-transparent placeholder:font-medium focus-visible:outline-none ${animating ? 'placeholder:text-transparent' : 'placeholder:text-[#8A8178]'} ${className}`}
      />
      <TypewriterPlaceholder active={animating} word={typed?.word} wordMs={typed?.ms} wordUntil={typed?.until} className={`absolute inset-0 block ${placeholderSize}`} />
    </span>
  );

  if (inline) {
    // The search screen (phones and tablets): the typing box stays at the top as a soft capsule with the hero capsule's
    // magnifier; only the list under it scrolls (overscroll contained, so the page behind never moves).
    return (
      <div className="flex min-h-0 flex-1 flex-col">
        <label className="flex h-[50px] shrink-0 cursor-text items-center gap-2.5 rounded-full bg-[#F2F0ED] px-4 shadow-[inset_0_0_0_1px_rgba(20,17,15,0.06)] focus-within:shadow-[inset_0_0_0_2px_#14110F]">
          <Search aria-hidden size={17} strokeWidth={2.2} className="shrink-0 text-[#5E564E]" />
          <span className="min-w-0 flex-1">{input('text-[16px] font-semibold text-[#14110F]', 'text-[16px]')}</span>
        </label>
        <div data-sheet-scroll className="mt-2 min-h-0 flex-1 overflow-y-auto overscroll-contain">{panelBody}</div>
      </div>
    );
  }

  return (
    <>
      <label className={fieldClass(active)}>
        <MapPin aria-hidden size={18} strokeWidth={2} className="shrink-0 text-[#C4401A]" />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className={FIELD_LABEL}>Where to</span>
          {input(`${FIELD_VALUE} [@supports(-webkit-touch-callout:none)]:focus:text-[16px]`, 'text-[14px]')}
        </span>
      </label>
      {(hasList || noResults) && <SearchPanel className="left-0 w-[26.25rem]">{panelBody}</SearchPanel>}
    </>
  );
});
