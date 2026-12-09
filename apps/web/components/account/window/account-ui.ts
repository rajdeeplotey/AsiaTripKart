'use client';

import { useSyncExternalStore } from 'react';

/**
 * What the desktop account menu (in the header) and the account window (on the /account pages) tell each other, so
 * the menu can grow into the window and fold back (Part 6). In memory only (P4).
 *
 * - menu: 'closed' | 'open' | 'measure' (drawn invisibly so the window can fold onto its rows) | 'fading' (the
 *   window has taken over: the menu fades out over it).
 * - backdrop: the soft hero colours behind the window. 'off', 'on' (fading in), or 'leaving' (fading out).
 * - windowOpen: an account window is on the page.
 * - from: the page the customer opened the window from; folding the window back returns there.
 */
export type Ui = { menu: 'closed' | 'open' | 'measure' | 'fading'; backdrop: 'off' | 'on' | 'leaving'; windowOpen: boolean; from: string | null };

/** The places of the menu's box and rows, named by `data-part` (who, overview, wishlist, whatsapp, logout). */
export type Shape = { box: DOMRect; parts: Record<string, DOMRect> };

const START: Ui = { menu: 'closed', backdrop: 'off', windowOpen: false, from: null };
let ui: Ui = START;
const subs = new Set<() => void>();

export function setUi(patch: Partial<Ui>) {
  const next = { ...ui, ...patch };
  if ((Object.keys(patch) as (keyof Ui)[]).every((k) => next[k] === ui[k])) return;
  ui = next;
  subs.forEach((f) => f());
}
export const getUi = () => ui;

export function useUi(): Ui {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => ui,
    () => START,
  );
}

/** The menu was clicked: its shape, for the window to grow from. Used once, and only if fresh. */
let grow: { shape: Shape; at: number } | null = null;
export const setGrowFrom = (shape: Shape) => void (grow = { shape, at: performance.now() });
export function takeGrowFrom(): Shape | null {
  const g = grow;
  grow = null;
  return g && performance.now() - g.at < 5000 ? g.shape : null;
}

/** The menu has been drawn invisibly for a fold: its shape, for the window to fold onto. */
let foldTo: Shape | null = null;
const foldSubs = new Set<(s: Shape) => void>();
export const onFoldShape = (f: (s: Shape) => void) => {
  foldSubs.add(f);
  return () => void foldSubs.delete(f);
};
export function giveFoldShape(shape: Shape) {
  foldTo = shape;
  foldSubs.forEach((f) => f(shape));
}
export const lastFoldShape = () => foldTo;

/** Measures an element and its `[data-part]` children. */
export function shapeOf(el: HTMLElement): Shape {
  const parts: Record<string, DOMRect> = {};
  el.querySelectorAll<HTMLElement>('[data-part]').forEach((p) => (parts[p.dataset.part!] = p.getBoundingClientRect()));
  return { box: el.getBoundingClientRect(), parts };
}

/** The account window's addresses: /account and its sections, and the same under /account/preview. */
export const isWindowPath = (p: string) => /^\/account(\/preview)?(\/(wishlist))?\/?$/.test(p);

export const GROW_MS = 600;
export const GROW_EASE = 'cubic-bezier(.3, .1, .2, 1)';
