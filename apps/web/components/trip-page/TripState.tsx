'use client';

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { useDest } from '@/components/destination/DestinationContext';
import { useDetail } from '@/components/destination/detail/DetailState';
import { galleryOf, Lightbox } from '@/components/destination/detail/Overview';
import { bookHref, defaultChoices, normaliseChoices, quoteTrip, type TripChoices, type TripQuote } from '@/lib/trip-price';
import { TripQuoteDialog } from './TripQuoteDialog';

type Ctx = {
  /** What the visitor has chosen so far (date, travellers, room, tier, extras): shared by the booking card, the price
   *  calculator, the hero's and the section bar's "Book now" and the phone bar, so they always show one price. */
  choices: TripChoices;
  setChoices: (patch: Partial<TripChoices>) => void;
  /** quoteTrip() for the current choices (lib/trip-price.ts, the one price calculation). */
  quote: TripQuote;
  /** The booking flow, opened with the current choices. */
  bookUrl: string;
  openPhotos: (index?: number) => void;
  /** "Get free quote": the quote form, with the callback form behind it. */
  openQuoteSheet: (source: string) => void;
  photoCount: number;
};
const TripCtx = createContext<Ctx | null>(null);
export const useTrip = () => {
  const c = useContext(TripCtx);
  if (!c) throw new Error('useTrip outside TripState');
  return c;
};

/** Trip page state on top of the page's DetailState (tier, print mode): choices, price, photos and quote dialogs. */
export function TripState({ children }: { children: ReactNode }) {
  const { pkg, tier, setTier } = useDetail();
  const { config } = useDest();
  const [own, setOwn] = useState(() => defaultChoices(pkg));
  // The hotel tier is the page's tier (DetailState), so the tier tabs, the calculator and the booking card agree.
  const choices = useMemo(() => normaliseChoices(pkg, { ...own, tier }), [pkg, own, tier]);
  const setChoices = useCallback((patch: Partial<TripChoices>) => {
    if (patch.tier && patch.tier !== tier) setTier(patch.tier);
    setOwn((c) => ({ ...c, ...patch }));
  }, [tier, setTier]);
  const quote = useMemo(() => quoteTrip(pkg, config.gstRate, choices), [pkg, config.gstRate, choices]);
  const keys = useMemo(() => galleryOf(pkg), [pkg]);
  const [photo, setPhoto] = useState<number | null>(null);
  const [sheet, setSheet] = useState<string | null>(null);
  const value = useMemo<Ctx>(() => ({
    choices, setChoices, quote,
    bookUrl: bookHref(pkg, choices),
    openPhotos: (i = 0) => setPhoto(i),
    openQuoteSheet: (source) => setSheet(source),
    photoCount: keys.length,
  }), [choices, setChoices, quote, pkg, keys.length]);
  return (
    <TripCtx.Provider value={value}>
      {children}
      {keys.length > 0 && <Lightbox keys={keys} start={photo ?? 0} open={photo !== null} onClose={() => setPhoto(null)} />}
      <TripQuoteDialog open={sheet !== null} source={sheet ?? 'package'} onClose={() => setSheet(null)} />
    </TripCtx.Provider>
  );
}
