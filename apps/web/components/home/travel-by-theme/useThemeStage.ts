'use client';

import { useCallback, useEffect, useRef, useState, type FocusEvent, type MutableRefObject, type RefObject } from 'react';
import { useReducedMotion } from '../scroll-motion';
import type { Img, ThemeView } from './data';

const AUTO_MS = 5000; // auto-advance interval
const HOLD_MS = 7000; // quiet time after a manual turn
const LEAVE_MS = 2500; // quiet time after the pointer leaves the section

export type Stage = {
  rootRef: RefObject<HTMLDivElement | null>;
  /** Where the ring is heading, as an unbounded index (wraps by 9), so it always turns the short way. */
  target: MutableRefObject<number>;
  /** The theme in front of the ring right now (0 … count-1), set by the ring as it turns. */
  active: number;
  setActive: (i: number) => void;
  visible: boolean;
  /** null until the media query is read on the client (treated as reduced: no easing, no auto-advance). */
  reduce: boolean | null;
  /** Turn the ring to an unbounded index (a manual turn: pauses auto-advance for 7 s). */
  go: (t: number) => void;
  /** The unbounded index for theme i that is nearest the current target. */
  near: (i: number) => number;
  rootProps: {
    onPointerEnter: () => void;
    onPointerLeave: () => void;
    onFocus: (e: FocusEvent<HTMLElement>) => void;
    onBlur: (e: FocusEvent<HTMLElement>) => void;
  };
};

/**
 * The section's state: its active theme, manual turns and the auto-advance timer (every 5 s while the section is on
 * screen; paused while the pointer is over it or keyboard focus is inside it, and for 7 s after a manual turn).
 */
export function useThemeStage(count: number, start: number): Stage {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const reduce = useReducedMotion();
  const target = useRef(start);
  const [active, setActive] = useState(start);
  const [visible, setVisible] = useState(false);
  const hold = useRef(0);
  const over = useRef(false);
  const focusIn = useRef(false);

  const go = useCallback((t: number) => {
    target.current = t;
    hold.current = performance.now() + HOLD_MS;
  }, []);

  const near = useCallback(
    (i: number) => {
      const k = Math.round(target.current / count);
      return [i + count * (k - 1), i + count * k, i + count * (k + 1)].sort(
        (a, b) => Math.abs(a - target.current) - Math.abs(b - target.current),
      )[0]!;
    },
    [count],
  );

  // Only run (ring frames and auto-advance) while the section is on screen.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(!!e?.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || reduce !== false) return;
    let last = performance.now();
    // Phones (the ≤ 900px layout): no auto-advance, the theme changes only when the visitor turns the ring.
    const wide = window.matchMedia('(min-width: 901px)');
    const id = window.setInterval(() => {
      const now = performance.now();
      if (!wide.matches || over.current || focusIn.current || now < hold.current) {
        last = now;
        return;
      }
      if (now - last > AUTO_MS) {
        target.current += 1;
        last = now;
      }
    }, 200);
    return () => window.clearInterval(id);
  }, [visible, reduce]);

  const rootProps = {
    onPointerEnter: () => {
      over.current = true;
    },
    onPointerLeave: () => {
      over.current = false;
      hold.current = Math.max(hold.current, performance.now() + LEAVE_MS);
    },
    // Keyboard focus pauses; a mouse click on an arrow (which also focuses it) does not hold it forever.
    onFocus: (e: FocusEvent<HTMLElement>) => {
      focusIn.current = (e.target as HTMLElement).matches(':focus-visible');
    },
    onBlur: (e: FocusEvent<HTMLElement>) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) focusIn.current = false;
    },
  };

  return { rootRef, target, active, setActive, visible, reduce, go, near, rootProps };
}

/**
 * The theme whose name, line and links are on screen: it trails `active` by 200 ms while the text fades out and back
 * in (opacity + 8px, .25s). Reduced motion: it follows at once.
 */
export function useSwap(active: number, reduce: boolean | null) {
  const [shown, setShown] = useState(active);
  const [out, setOut] = useState(false);
  useEffect(() => {
    if (active === shown) return;
    if (reduce !== false) {
      setShown(active);
      return;
    }
    setOut(true);
    const t = window.setTimeout(() => {
      setShown(active);
      setOut(false);
    }, 200);
    return () => window.clearTimeout(t);
  }, [active, shown, reduce]);
  return { shown, out };
}

/** title: the full name (the panel's title, phones); name and label: the desktop panel's name (without its "<place>:")
 *  and the destination above it (none for a theme with no trips). */
export type PanelItem = { key: string; title: string; name: string; label?: string; price?: string; href: string; img: Img; cta: string };

/** The trip panels for a theme: up to n real packages; none → the theme photo as one panel, with no price. */
export function panelItems(t: ThemeView, n: number): PanelItem[] {
  if (!t.trips.length) return [{ key: `theme-${t.slug}`, title: t.name, name: t.name, href: t.href, img: t.wide ?? t.img, cta: 'See all trips →' }];
  return t.trips.slice(0, n).map((p) => ({ key: p.slug, title: p.title, name: p.name, label: p.place, price: p.price, href: p.href, img: p.img, cta: 'View trip →' }));
}
