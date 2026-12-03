'use client';

import { useRouter } from 'next/navigation';
import { useMemo, type MouseEvent } from 'react';

/*
 * Travel by theme: a quick fade to the page a theme or trip opens. A cream layer on <body> (so it outlives the route
 * change) fades in over 180 ms, the router navigates, and once the address shows the destination the layer fades out
 * over 260 ms and is removed. Nothing else animates.
 */

const OUT_MS = 180;
const IN_MS = 260;
const SAFETY_MS = 4000;

let layer: HTMLDivElement | null = null;
let timers: number[] = [];
let listening = false;

/** Removes the layer (if any) and stops everything waiting on it. */
function clear() {
  timers.forEach((t) => window.clearTimeout(t));
  timers.forEach((t) => window.clearInterval(t));
  timers = [];
  layer?.remove();
  layer = null;
}

/** True when the click should be left to the browser (and Next's Link): a new tab or window, or reduced motion. */
function leaveToBrowser(e: MouseEvent<HTMLAnchorElement>) {
  return (
    e.button !== 0 ||
    e.metaKey ||
    e.ctrlKey ||
    e.shiftKey ||
    e.altKey ||
    e.currentTarget.target === '_blank' ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function start(href: string, push: (href: string) => void) {
  if (!listening) {
    // A page restored from the back/forward cache, or Back pressed mid-fade: nothing left on screen.
    window.addEventListener('pageshow', clear);
    window.addEventListener('popstate', clear);
    listening = true;
  }
  const el = document.createElement('div');
  el.setAttribute('aria-hidden', 'true');
  el.style.cssText = 'position:fixed;inset:0;z-index:2000;background:var(--surface-warm,#fbf8f3);opacity:0';
  document.body.appendChild(el);
  layer = el;

  const dest = new URL(href, window.location.href);
  const target = dest.pathname + dest.search;

  el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: OUT_MS, easing: 'ease-out', fill: 'forwards' });
  timers.push(window.setTimeout(clear, SAFETY_MS));
  timers.push(
    window.setTimeout(() => {
      try {
        push(href);
      } catch {
        clear();
        window.location.assign(href);
        return;
      }
      // The destination is showing once the address bar has it; two frames later it has painted.
      const poll = window.setInterval(() => {
        if (window.location.pathname + window.location.search !== target) return;
        window.clearInterval(poll);
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            if (layer !== el) return;
            const fade = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: IN_MS, easing: 'ease-out', fill: 'forwards' });
            fade.onfinish = () => layer === el && clear();
          }),
        );
      }, 50);
      timers.push(poll);
    }, OUT_MS),
  );
}

/**
 * Handlers for a link that opens with the fade. `open` starts the fade for a click on a link to `href` and cancels the
 * link's own navigation; a click it leaves alone (new tab, reduced motion) the link handles as usual.
 */
export function useQuickFade() {
  const router = useRouter();
  return useMemo(() => {
    const prefetch = (href: string) => {
      try {
        router.prefetch(href);
      } catch {
        /* a prefetch is only a head start */
      }
    };
    const open = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
      if (layer) {
        e.preventDefault(); // a fade is already running: ignore the click
        return;
      }
      if (leaveToBrowser(e)) return;
      e.preventDefault();
      start(href, (h) => router.push(h));
    };
    const link = (href: string) => ({
      onClick: (e: MouseEvent<HTMLAnchorElement>) => open(e, href),
      onPointerEnter: () => prefetch(href),
      onFocus: () => prefetch(href),
    });
    return { prefetch, open, link };
  }, [router]);
}

export type QuickFade = ReturnType<typeof useQuickFade>;
