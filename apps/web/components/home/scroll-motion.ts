'use client';

import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { Playfair_Display } from 'next/font/google';

// Shared by the scroll-driven Winter Sale section and the Travel by theme section.

/** The layout loads Playfair Display upright only; "Winter / Sale" and the turntable's ghost word need the real 600 italic. */
export const playfairItalic = Playfair_Display({ subsets: ['latin'], weight: ['600'], style: ['italic'], variable: '--hm-serif-italic', display: 'swap' });

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
/** 0 → 1 while p goes from a to b. */
export const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a), 0, 1);
export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const REDUCE = '(prefers-reduced-motion: reduce)';

/** Whether the visitor asks for reduced motion; null until known (on the server and in the first client render). */
export function useReducedMotion() {
  const [reduce, setReduce] = useState<boolean | null>(null);
  useEffect(() => {
    const mq = window.matchMedia(REDUCE);
    const sync = () => setReduce(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);
  return reduce;
}

/** Scroll progress of a pinned section: 0 when its top reaches the top of the screen, 1 when its bottom reaches the bottom. */
export function pinProgress(pin: HTMLElement) {
  const r = pin.getBoundingClientRect();
  const span = r.height - window.innerHeight;
  return span > 0 ? clamp(-r.top / span, 0, 1) : r.top < 0 ? 1 : 0;
}

/** The page offset at which a pinned section's progress is `p`. */
export function pinScrollTop(pin: HTMLElement, p: number) {
  const r = pin.getBoundingClientRect();
  return Math.round(window.scrollY + r.top + p * Math.max(0, r.height - window.innerHeight));
}

/**
 * One requestAnimationFrame loop for a pinned section, running only while the section is within half a screen of the
 * viewport. Each frame it reads the scroll progress p and eases a smoothed value towards it (s += (p - s) * 0.14), so
 * the motion is scrubbed rather than jumpy, and calls `frame(s)` when s has changed. `redraw()` (returned) makes the
 * next frame call `frame` again even if s is unchanged, e.g. after a resize. Off while `enabled` is false.
 */
export function useScrub(pinRef: RefObject<HTMLElement | null>, frame: (s: number) => void, enabled: boolean) {
  const frameRef = useRef(frame);
  const dirty = useRef(true);
  useLayoutEffect(() => {
    frameRef.current = frame;
  });

  useEffect(() => {
    const pin = pinRef.current;
    if (!pin || !enabled) return;
    let raf = 0;
    let s = -1; // -1: take the current progress as is on the first frame (no easing in from 0 after a reload mid-page)
    const tick = () => {
      const p = pinProgress(pin);
      const next = s < 0 ? p : Math.abs(p - s) < 0.0004 ? p : s + (p - s) * 0.14;
      if (next !== s || dirty.current) {
        s = next;
        dirty.current = false;
        frameRef.current(s);
      }
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      s = -1;
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          if (!raf) raf = requestAnimationFrame(tick);
        } else stop();
      },
      { rootMargin: '50% 0px' },
    );
    io.observe(pin);
    return () => {
      io.disconnect();
      stop();
    };
  }, [pinRef, enabled]);

  return { redraw: () => (dirty.current = true) };
}
