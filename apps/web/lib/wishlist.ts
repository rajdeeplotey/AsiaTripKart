'use client';

// One shared wishlist for every heart on the site (cards, package pages, header, tab bar, /wishlist).
// A tiny external store (useSyncExternalStore), so no provider is needed in app/layout.tsx.
// Persisted in localStorage ("atk_wishlist_v1") as small snapshots, so /wishlist renders without refetching.
// Other tabs stay in sync through the "storage" event.
// TODO(account): when login exists, merge these items into the user's account and sync both ways.
import { useCallback, useSyncExternalStore } from 'react';

export const WISHLIST_KEY = 'atk_wishlist_v1';

/** Snapshot of a saved trip: everything the wishlist page needs to render a card. */
export type WishItem = {
  /** Source-prefixed id, e.g. "th:phuket-krabi-escape" (Thailand) or "pkg:bali-ubud-seminyak-escape". */
  id: string;
  slug: string;
  country: string;
  title: string;
  image: string;
  imageAlt?: string;
  nights: number;
  days: number;
  cities: string[];
  priceFrom: number;
  badge?: string;
  /** Where "View trip" goes. */
  href: string;
  savedAt: number;
};

type State = WishItem[];
const EMPTY: State = [];
let state: State = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function read(): State {
  try {
    const raw = localStorage.getItem(WISHLIST_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x) => x && typeof x.id === 'string') : [];
  } catch {
    return [];
  }
}
function ensureLoaded() {
  if (loaded || typeof window === 'undefined') return;
  loaded = true;
  state = read();
  window.addEventListener('storage', (e) => {
    if (e.key !== WISHLIST_KEY) return;
    state = read();
    listeners.forEach((l) => l());
  });
}
function commit(next: State) {
  state = next;
  try { localStorage.setItem(WISHLIST_KEY, JSON.stringify(next)); } catch { /* storage full or blocked: keep in memory */ }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  ensureLoaded();
  listeners.add(l);
  return () => listeners.delete(l);
};
const getSnapshot = () => { ensureLoaded(); return state; };
const getServerSnapshot = () => EMPTY;

// ── Effects bus: hearts, toast, flight and badges coordinate through these events ─────────────────────────
export type WishFx =
  | { type: 'saved'; item: WishItem; from?: DOMRect }
  | { type: 'removed'; item: WishItem; silent?: boolean }
  | { type: 'restored'; item: WishItem }
  | { type: 'flight-start' }
  | { type: 'flight-land' };
const fxListeners = new Set<(e: WishFx) => void>();
export const onWishFx = (fn: (e: WishFx) => void) => { fxListeners.add(fn); return () => { fxListeners.delete(fn); }; };
export const emitWishFx = (e: WishFx) => fxListeners.forEach((fn) => fn(e));

// ── Actions ───────────────────────────────────────────────────────────────────────────────────────────────
export const wishlist = {
  get items() { return getSnapshot(); },
  isSaved: (id: string) => getSnapshot().some((x) => x.id === id),
  add(item: Omit<WishItem, 'savedAt'> & { savedAt?: number }, from?: DOMRect) {
    if (wishlist.isSaved(item.id)) return;
    const full = { ...item, savedAt: item.savedAt ?? Date.now() } as WishItem;
    commit([full, ...getSnapshot()]);
    emitWishFx({ type: 'saved', item: full, from });
  },
  remove(id: string, opts?: { silent?: boolean }) {
    const item = getSnapshot().find((x) => x.id === id);
    if (!item) return;
    commit(getSnapshot().filter((x) => x.id !== id));
    emitWishFx({ type: 'removed', item, silent: opts?.silent });
  },
  /** Put a removed item back where it was (Undo). */
  restore(item: WishItem) {
    if (wishlist.isSaved(item.id)) return;
    commit([...getSnapshot(), item].sort((a, b) => b.savedAt - a.savedAt));
    emitWishFx({ type: 'restored', item });
  },
  toggle(item: Omit<WishItem, 'savedAt'>, from?: DOMRect) {
    if (wishlist.isSaved(item.id)) wishlist.remove(item.id);
    else wishlist.add(item, from);
  },
  addMany(items: Omit<WishItem, 'savedAt'>[]) {
    const have = new Set(getSnapshot().map((x) => x.id));
    const now = Date.now();
    const fresh = items.filter((x) => !have.has(x.id)).map((x, i) => ({ ...x, savedAt: now - i }) as WishItem);
    if (fresh.length) commit([...fresh, ...getSnapshot()]);
    return fresh.length;
  },
  clear() { commit([]); },
};

/** Shared wishlist state + actions. All components using it re-render together when it changes. */
export function useWishlist() {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const isSaved = useCallback((id: string) => items.some((x) => x.id === id), [items]);
  return {
    items,
    count: items.length,
    isSaved,
    toggle: wishlist.toggle,
    remove: wishlist.remove,
    restore: wishlist.restore,
    addMany: wishlist.addMany,
    clear: wishlist.clear,
  };
}

/** Count badge text: hidden at 0, "9+" above 9. */
export const badgeText = (n: number) => (n <= 0 ? '' : n > 9 ? '9+' : String(n));
