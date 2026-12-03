'use client';

import { useRouter } from 'next/navigation';
import { MapPin, Package as PackageIcon, Search, Sparkles, X } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { STYLE_LABELS } from '@/data/destinations/styles';
import type { City, TripStyle } from '@/data/destinations/types';
import { track } from '@/lib/analytics';
import { cityCounts, matchesText, packageHref } from '@/lib/trips';
import { useDest } from '../DestinationContext';
import { useListing } from './ListingState';
import s from './listing.module.css';

type Suggestion =
  | { kind: 'city'; label: City; count: number }
  | { kind: 'style'; label: string; style: TripStyle }
  | { kind: 'package'; label: string; href: string; slug: string };

/**
 * Smart search: the placeholder rotates every 2.5s ("Search 'Phuket'"…) until the field is focused or has text.
 * Typing filters the results below live; suggestions jump straight to a city, a trip style or a package.
 */
export function HeroSearch() {
  const { filters, update, scrollToResults } = useListing();
  const { config, packages } = useDest();
  const WORDS = config.searchWords;
  const CITY_COUNTS = useMemo(() => cityCounts(packages), [packages]);
  const page = config.analytics.page;
  const router = useRouter();
  const id = useId();
  const [text, setText] = useState(filters.q);
  const [focused, setFocused] = useState(false);
  const [word, setWord] = useState(0);
  const [active, setActive] = useState(-1);
  const debounce = useRef<number | undefined>(undefined);

  useEffect(() => setText(filters.q), [filters.q]);

  useEffect(() => {
    if (focused || text) return;
    const t = window.setInterval(() => setWord((w) => (w + 1) % WORDS.length), 2500);
    return () => window.clearInterval(t);
  }, [focused, text, WORDS.length]);

  const suggestions = useMemo<Suggestion[]>(() => {
    const q = text.trim().toLowerCase();
    if (!q) return [];
    const cities = (Object.keys(CITY_COUNTS) as City[]).filter((c) => c.toLowerCase().includes(q)).map((c): Suggestion => ({ kind: 'city', label: c, count: CITY_COUNTS[c] ?? 0 }));
    const styles = config.styles.map((k) => [k, STYLE_LABELS[k]] as [TripStyle, string]).filter(([k, l]) => l.toLowerCase().includes(q) || k.includes(q)).map(([k, l]): Suggestion => ({ kind: 'style', label: l, style: k }));
    const pkgs = packages.filter((p) => matchesText(p, q)).slice(0, 4).map((p): Suggestion => ({ kind: 'package', label: p.title, href: packageHref(p), slug: p.slug }));
    return [...cities, ...styles, ...pkgs].slice(0, 8);
  }, [text, CITY_COUNTS, config.styles, packages]);
  const open = focused && suggestions.length > 0;

  const onType = (v: string) => {
    setText(v);
    setActive(-1);
    window.clearTimeout(debounce.current);
    debounce.current = window.setTimeout(() => {
      update({ q: v }, 'replace');
      if (v.trim().length >= 3) track('search', { query: v.trim(), page });
    }, 220);
  };

  const choose = (sg: Suggestion) => {
    setFocused(false);
    track('search', { query: text.trim(), choice: `${sg.kind}:${sg.label}`, page });
    if (sg.kind === 'package') { router.push(sg.href); return; }
    setText('');
    update(sg.kind === 'city' ? { q: '', cities: [sg.label] } : { q: '', style: sg.style });
    scrollToResults();
  };

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' && suggestions.length) { e.preventDefault(); setActive((a) => (a + 1) % suggestions.length); }
    else if (e.key === 'ArrowUp' && suggestions.length) { e.preventDefault(); setActive((a) => (a <= 0 ? suggestions.length - 1 : a - 1)); }
    else if (e.key === 'Escape') { setFocused(false); }
    else if (e.key === 'Enter') {
      e.preventDefault();
      if (open && active >= 0) choose(suggestions[active]!);
      else { window.clearTimeout(debounce.current); update({ q: text }, 'push'); setFocused(false); scrollToResults(); }
    }
  };

  const listId = `${id}-list`;
  return (
    <div className={s.search} role="search">
      <Search aria-hidden size={20} className={s.searchIcon} />
      <input
        className={s.searchInput}
        role="combobox"
        aria-label={`Search ${config.name} trips by city, style or package`}
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && active >= 0 ? `${id}-opt-${active}` : undefined}
        autoComplete="off"
        value={text}
        onChange={(e) => onType(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => window.setTimeout(() => setFocused(false), 120)}
        onKeyDown={onKey}
      />
      {!text && (
        <span className={s.searchPlaceholder} aria-hidden>
          Search ‘<span key={word} className={s.searchWord}>{WORDS[word]}</span>’
        </span>
      )}
      {text && (
        <button type="button" className={s.searchClear} aria-label="Clear search" onClick={() => { setText(''); update({ q: '' }); }}>
          <X aria-hidden size={18} />
        </button>
      )}
      <button type="button" className={s.searchGo} onClick={() => { update({ q: text }); scrollToResults(); }}>Search</button>
      {open && (
        <ul id={listId} role="listbox" className={s.suggest} aria-label="Suggestions">
          {suggestions.map((sg, i) => (
            <li
              key={`${sg.kind}-${sg.label}`} id={`${id}-opt-${i}`} role="option" aria-selected={i === active}
              className={i === active ? s.suggestOn : undefined}
              onMouseDown={(e) => { e.preventDefault(); choose(sg); }}
            >
              {sg.kind === 'city' ? <MapPin aria-hidden size={16} /> : sg.kind === 'style' ? <Sparkles aria-hidden size={16} /> : <PackageIcon aria-hidden size={16} />}
              <span>{sg.label}</span>
              <small>{sg.kind === 'city' ? `${sg.count} ${sg.count === 1 ? 'trip' : 'trips'}` : sg.kind === 'style' ? 'Trip style' : 'Package'}</small>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** "View all journeys ↓" and "Help me plan my trip" (opens the quote drawer). */
export function HeroActions() {
  const { scrollToResults, openQuote } = useListing();
  return (
    <div className={s.heroActions}>
      <button type="button" className={`${s.heroBtn} ${s.heroBtnPrimary}`} onClick={scrollToResults}>View all journeys <span aria-hidden>↓</span></button>
      <button type="button" className={`${s.heroBtn} ${s.heroBtnGhost}`} onClick={() => openQuote('listing-hero')}>Help me plan my trip</button>
    </div>
  );
}
