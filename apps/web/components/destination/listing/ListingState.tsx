'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { track } from '@/lib/analytics';
import { EMPTY_FILTERS, parseFilters, serializeFilters, type Filters } from '@/lib/trips';
import { useDest } from '../DestinationContext';
import { QuoteDialog } from '../QuoteCard';

type Ctx = {
  filters: Filters;
  /** Merge a change into the filters and the URL. 'push' adds a history entry (back button), 'replace' doesn't (typing). */
  update: (patch: Partial<Filters>, mode?: 'push' | 'replace') => void;
  clearAll: () => void;
  openQuote: (source: string) => void;
  compare: string[];
  setCompare: (slugs: string[]) => void;
  scrollToResults: () => void;
};

const ListingCtx = createContext<Ctx | null>(null);
export const useListing = () => {
  const ctx = useContext(ListingCtx);
  if (!ctx) throw new Error('useListing outside ListingState');
  return ctx;
};

const reduceMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Filters, sort, view and search live in the URL query (shareable, back/forward work) and in this state, so results
 * update instantly without a page load. The server renders the first view from the same query.
 */
export function ListingState({ initial, children }: { initial: Filters; children: ReactNode }) {
  const [filters, setFilters] = useState<Filters>(initial);
  const [compare, setCompare] = useState<string[]>([]);
  const [quote, setQuote] = useState<string | null>(null);
  const { packages } = useDest();

  // Back / forward: read the filters back from the URL.
  useEffect(() => {
    const onPop = () => setFilters(parseFilters(Object.fromEntries(new URLSearchParams(window.location.search)), packages));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [packages]);

  const write = useCallback((next: Filters, mode: 'push' | 'replace') => {
    const qs = serializeFilters(next);
    const url = `${window.location.pathname}${qs ? `?${qs}` : ''}`;
    if (url === `${window.location.pathname}${window.location.search}`) return;
    window.history[mode === 'push' ? 'pushState' : 'replaceState'](window.history.state, '', url);
  }, []);

  const update = useCallback(
    (patch: Partial<Filters>, mode: 'push' | 'replace' = 'push') => {
      setFilters((prev) => {
        const next = { ...prev, ...patch };
        write(next, mode);
        return next;
      });
      const keys = Object.keys(patch).filter((k) => k !== 'q');
      if (keys.length) track('filter_change', { filters: keys.join(','), query: serializeFilters({ ...EMPTY_FILTERS, ...patch }) });
    },
    [write],
  );

  const clearAll = useCallback(() => {
    setFilters((prev) => {
      const next = { ...EMPTY_FILTERS, sort: prev.sort, view: prev.view };
      write(next, 'push');
      return next;
    });
    track('filter_change', { filters: 'clear_all', query: '' });
  }, [write]);

  const scrollToResults = useCallback(() => {
    document.getElementById('results')?.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' });
  }, []);

  const value = useMemo<Ctx>(
    () => ({ filters, update, clearAll, openQuote: (source) => setQuote(source), compare, setCompare, scrollToResults }),
    [filters, update, clearAll, compare, scrollToResults],
  );

  return (
    <ListingCtx.Provider value={value}>
      {children}
      <QuoteDialog open={quote !== null} onClose={() => setQuote(null)} source={quote ?? 'listing'} variant="drawer" prefill={{ style: filters.style ?? undefined }} />
    </ListingCtx.Provider>
  );
}
