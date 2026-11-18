'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Package, Tier } from '@/data/destinations/types';
import { QuoteDialog } from '../QuoteCard';
import type { TripPrefill } from '../QuoteForm';

type Ctx = {
  pkg: Package;
  tier: Tier;
  setTier: (t: Tier) => void;
  openQuote: (source: string, prefill?: TripPrefill) => void;
  /** True while printing (Download PDF): every accordion opens. */
  printing: boolean;
};
const DetailCtx = createContext<Ctx | null>(null);
export const useDetail = () => {
  const c = useContext(DetailCtx);
  if (!c) throw new Error('useDetail outside DetailState');
  return c;
};

/** Shared state for a package page: chosen hotel tier (price card ↔ hotels & prices), quote dialog, print mode. */
export function DetailState({ pkg, children }: { pkg: Package; children: ReactNode }) {
  const [tier, setTier] = useState<Tier>(pkg.defaultTier);
  const [quote, setQuote] = useState<{ source: string; prefill?: TripPrefill } | null>(null);
  const [printing, setPrinting] = useState(false);

  useEffect(() => {
    const before = () => setPrinting(true);
    const after = () => setPrinting(false);
    window.addEventListener('beforeprint', before);
    window.addEventListener('afterprint', after);
    return () => { window.removeEventListener('beforeprint', before); window.removeEventListener('afterprint', after); };
  }, []);

  const openQuote = useCallback((source: string, prefill?: TripPrefill) => setQuote({ source, prefill }), []);
  const value = useMemo(() => ({ pkg, tier, setTier, openQuote, printing }), [pkg, tier, openQuote, printing]);
  return (
    <DetailCtx.Provider value={value}>
      {children}
      <QuoteDialog open={quote !== null} onClose={() => setQuote(null)} source={quote?.source ?? 'package'} packageSlug={pkg.slug} prefill={{ tier, ...quote?.prefill }} />
    </DetailCtx.Provider>
  );
}
