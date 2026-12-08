'use client';

// The wishlist page's behaviour, one copy for both of its views (WishlistView on computers, WishlistPhone under
// 1024px): sort, compare, share, the trips a friend shared (?ids=), clear all, and removing a card (animated, or by a
// swipe on touch screens). The saved trips themselves live in lib/wishlist.ts (this browser, and the account when
// signed in); nothing here stores anything.
import { useEffect, useMemo, useRef, useState } from 'react';
import { track } from '@/lib/analytics';
import { useWishlist, wishlist, type WishItem } from '@/lib/wishlist';

export type Snap = Omit<WishItem, 'savedAt'>;
export type Sort = 'recent' | 'price' | 'duration';
export const SORT_OPTIONS: { value: Sort; label: string }[] = [
  { value: 'recent', label: 'Recently saved' },
  { value: 'price', label: 'Price: low to high' },
  { value: 'duration', label: 'Duration' },
];
const INR = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
export const inr = (n: number) => `₹${INR.format(n)}`;
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The saved trips in the chosen order: newest saved first, lowest price first, or shortest first (then cheapest). */
export function sortSaved<T extends Pick<WishItem, 'priceFrom' | 'nights' | 'savedAt'>>(items: readonly T[], sort: Sort): T[] {
  const out = [...items];
  if (sort === 'price') out.sort((a, b) => a.priceFrom - b.priceFrom);
  else if (sort === 'duration') out.sort((a, b) => a.nights - b.nights || a.priceFrom - b.priceFrom);
  else out.sort((a, b) => b.savedAt - a.savedAt);
  return out;
}

/** Tick or untick a trip for comparing. Once `max` are ticked, more are refused (the same list comes back). */
export function pickForCompare(chosen: string[], id: string, on: boolean, max: number): string[] {
  if (!on) return chosen.filter((x) => x !== id);
  return chosen.includes(id) || chosen.length >= max ? chosen : [...chosen, id];
}

/** Everything the page does with the saved trips. `maxCompare`: how many trips can be compared at once. */
export function useWishlistPage(shared: Snap[], maxCompare: number) {
  const { items, count, isSaved, addMany } = useWishlist();
  const [ready, setReady] = useState(false);
  const [sort, setSort] = useState<Sort>('recent');
  const [copied, setCopied] = useState(false);
  const [compare, setCompare] = useState<string[]>([]);
  const [notice, setNotice] = useState('');
  useEffect(() => setReady(true), []);

  const sorted = useMemo(() => sortSaved(items, sort), [items, sort]);
  const sharedNew = shared.filter((x) => !isSaved(x.id));
  const compared = compare.map((id) => items.find((x) => x.id === id)).filter((x): x is WishItem => !!x);
  useEffect(() => setCompare((c) => c.filter((id) => items.some((x) => x.id === id))), [items]);

  const toggleCompare = (id: string, on: boolean) => setCompare((c) => pickForCompare(c, id, on, maxCompare));

  const share = async () => {
    const url = `${window.location.origin}/wishlist?ids=${items.map((x) => x.id).join(',')}`;
    track('wishlist_share', { count });
    if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
      try { await navigator.share({ title: 'My AsiaTripKart wishlist', url }); } catch { /* cancelled */ }
      return;
    }
    try { await navigator.clipboard.writeText(url); setCopied(true); window.setTimeout(() => setCopied(false), 2000); } catch { /* ignore */ }
  };

  const saveShared = () => {
    const n = addMany(sharedNew);
    setNotice(`${n} ${n === 1 ? 'trip' : 'trips'} saved to your wishlist`);
    track('wishlist_save_shared', { count: n });
  };
  const clearAll = () => { wishlist.clear(); setNotice('Wishlist cleared'); track('wishlist_clear', {}); };
  const trackCompare = (n: number) => track('compare_open', { count: n, page: 'wishlist' });

  /** The quote dialog's note: the saved trips (or the ones given, e.g. the two being compared). */
  const quoteNote = (list: { title: string }[] = items) => `Quote for my saved trips: ${list.map((x) => x.title).join('; ')}`;

  return { items, count, ready, sort, setSort, sorted, sharedNew, compare, compared, toggleCompare, setCompare, maxCompare, share, copied, saveShared, clearAll, notice, trackCompare, quoteNote };
}

/**
 * Removing one saved card: it shrinks away first (none with "reduce motion"), and on touch screens a swipe to the left
 * reveals "Remove" (vertical scrolling stays native: the card has touch-action: pan-y).
 */
export function useCardRemoval(id: string, enabled: boolean) {
  const [leaving, setLeaving] = useState(false);
  const [x, setX] = useState(0);
  const drag = useRef<{ x0: number; y0: number; base: number; horizontal: boolean | null } | null>(null);

  const removeAnimated = () => {
    if (reduced()) { wishlist.remove(id); return; }
    setLeaving(true);
    window.setTimeout(() => wishlist.remove(id), 280);
  };

  const onPointerDown = (e: React.PointerEvent) => { if (!enabled || e.pointerType === 'mouse') return; drag.current = { x0: e.clientX, y0: e.clientY, base: x, horizontal: null }; };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x0, dy = e.clientY - d.y0;
    if (d.horizontal === null && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) d.horizontal = Math.abs(dx) > Math.abs(dy);
    if (d.horizontal) setX(Math.max(-96, Math.min(0, d.base + dx)));
  };
  const onPointerUp = () => { const d = drag.current; drag.current = null; if (d?.horizontal) setX(x < -48 ? -96 : 0); };

  return { x, leaving, removeAnimated, swipe: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp } };
}
