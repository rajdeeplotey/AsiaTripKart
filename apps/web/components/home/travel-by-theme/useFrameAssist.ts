'use client';

import { useEffect, type RefObject } from 'react';

/*
 * Travel by theme ("Horizon") framing, desktop only:
 *  1. Keeps --hdr-h (bottom edge of the stuck site header) and --band-h (the heading band's height) up to date on the
 *     section, so its CSS can size the stage to fit the screen under the header.
 *  2. "Frame assist": when a wheel, trackpad or scrollbar gesture ends with the section nearly in place, one short
 *     smooth scroll finishes the move so the section sits exactly under the header. It waits until there has been no
 *     scroll input for 250ms, runs once, and is cancelled by any new input. It never runs after keyboard scrolling
 *     (arrows, Page Down, Space: the visitor is reading down the page, and a held key pauses between repeats), and
 *     never blocks, slows or redirects the visitor's own scrolling.
 */

const IDLE_MS = 160; // gesture end where `scrollend` is missing: no scroll event for this long
const MIN_OFF = 6; // closer than this counts as aligned
const REARM_PX = 40; // after an assist, the visitor must move this far before the next one
const ASSIST_TIMEOUT_MS = 1500; // safety: stop treating the scroll as ours after this long
const QUIET_MS = 250; // the assist waits this long after the gesture ends, with no new input, before it moves
const KEYS = new Set(['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' ', 'Spacebar']);

/** Bottom edge of the site header in its stuck state (fixed at the top, utility bar collapsed): its main row. */
function headerBottom(): number {
  const row = document.querySelector('header')?.lastElementChild;
  return row ? Math.round(row.getBoundingClientRect().height) : 94;
}

function scrollLocked(): boolean {
  const b = getComputedStyle(document.body);
  const h = getComputedStyle(document.documentElement);
  return b.overflow === 'hidden' || b.overflowY === 'hidden' || h.overflow === 'hidden' || h.overflowY === 'hidden' || b.position === 'fixed';
}

function typing(): boolean {
  const el = document.activeElement as HTMLElement | null;
  return !!el && (el.isContentEditable || el.matches('input, textarea, select'));
}

export function useFrameAssist(
  sectionRef: RefObject<HTMLElement | null>,
  bandRef: RefObject<HTMLElement | null>,
  stageRef: RefObject<HTMLElement | null>,
) {
  // 1. Header and band heights as CSS variables (the server render uses the CSS fallbacks).
  useEffect(() => {
    const section = sectionRef.current;
    const band = bandRef.current;
    if (!section || !band) return;
    const measure = () => {
      section.style.setProperty('--hdr-h', `${headerBottom()}px`);
      section.style.setProperty('--band-h', `${Math.round(band.getBoundingClientRect().height)}px`);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(band);
    const row = document.querySelector('header')?.lastElementChild;
    if (row) ro.observe(row);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [sectionRef, bandRef]);

  // 2. Frame assist.
  useEffect(() => {
    const section = sectionRef.current;
    const band = bandRef.current;
    const stage = stageRef.current;
    if (!section || !band || !stage) return;

    const hasScrollEnd = 'onscrollend' in window;
    const wide = window.matchMedia('(min-width: 900px)');
    const coarse = window.matchMedia('(pointer: coarse)');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

    let moving = false; // inside a visitor's gesture
    let restY = window.scrollY; // where the page last came to rest
    let startY = restY;
    let idle = 0;
    let ours = false; // our own smooth scroll is running
    let oursTimer = 0;
    let assistY: number | null = null; // where the last assist landed
    let pointerDown = false;
    let pending = false; // a gesture ended while the mouse button was still down
    let byKey = false; // the current gesture was started or continued from the keyboard
    let quiet = 0; // the waiting assist (QUIET_MS)

    const enabled = (H: number) => {
      if (!wide.matches || coarse.matches || reduce.matches) return false;
      if (typing() || scrollLocked()) return false;
      const height = stage.getBoundingClientRect().bottom - band.getBoundingClientRect().top; // band + stage
      return height <= window.innerHeight - H + 8;
    };

    const endOurs = () => {
      ours = false;
      window.clearTimeout(oursTimer);
    };

    const decide = (delta: number) => {
      const H = headerBottom();
      if (!enabled(H)) return;
      const y = window.scrollY;
      if (assistY !== null) {
        if (Math.abs(y - assistY) < REARM_PX) return;
        assistY = null;
      }
      const vh = window.innerHeight;
      const maxY = document.documentElement.scrollHeight - vh;
      const target = Math.min(maxY, Math.round(section.getBoundingClientRect().top + y - H));
      const off = y - target;
      if (Math.abs(off) <= MIN_OFF) return;
      const jump = Math.abs(delta) >= 0.6 * vh;
      const ok = jump
        ? off > -0.45 * vh && off < 0.45 * vh
        : (delta > 0 && off > -0.28 * vh && off < 0) || (delta < 0 && off > 0 && off < 0.2 * vh);
      if (!ok) return;
      ours = true;
      assistY = target;
      oursTimer = window.setTimeout(endOurs, ASSIST_TIMEOUT_MS);
      window.scrollTo({ top: target, behavior: 'smooth' });
    };

    const end = () => {
      window.clearTimeout(idle);
      if (ours) {
        endOurs();
        restY = window.scrollY;
        return;
      }
      if (!moving) return;
      if (pointerDown) {
        pending = true; // e.g. a scrollbar thumb still held: decide on release
        return;
      }
      moving = false;
      pending = false;
      restY = window.scrollY;
      const delta = restY - startY;
      window.clearTimeout(quiet);
      if (byKey) return; // keyboard scrolling: never
      quiet = window.setTimeout(() => decide(delta), QUIET_MS);
    };

    const onScroll = () => {
      if (ours) {
        if (!hasScrollEnd) {
          window.clearTimeout(idle);
          idle = window.setTimeout(end, IDLE_MS);
        }
        return;
      }
      if (!moving) {
        moving = true;
        startY = restY;
      }
      if (!hasScrollEnd) {
        window.clearTimeout(idle);
        idle = window.setTimeout(end, IDLE_MS);
      }
    };

    // New input: a waiting assist is dropped. During an assist, the scroll is the visitor's again (and counts from
    // where the page is now).
    const onInput = () => {
      window.clearTimeout(quiet);
      byKey = false;
      if (!ours) return;
      endOurs();
      moving = true;
      startY = window.scrollY;
    };
    const onKey = (e: KeyboardEvent) => {
      const key = KEYS.has(e.key) && !typing();
      onInput();
      if (key) {
        byKey = true;
        if (!moving) { moving = true; startY = window.scrollY; }
      }
    };
    const onDown = (e: PointerEvent) => {
      onInput();
      if (e.pointerType === 'mouse') pointerDown = true;
    };
    const release = () => {
      if (!pointerDown) return;
      pointerDown = false;
      if (pending) end();
    };
    const onMove = (e: MouseEvent) => {
      if (pointerDown && e.buttons === 0) release(); // a release we didn't see (e.g. outside the window)
    };

    const opts = { passive: true } as const;
    window.addEventListener('scroll', onScroll, opts);
    if (hasScrollEnd) window.addEventListener('scrollend', end);
    window.addEventListener('wheel', onInput, opts);
    window.addEventListener('touchstart', onInput, opts);
    window.addEventListener('keydown', onKey);
    window.addEventListener('mousedown', onInput);
    window.addEventListener('pointerdown', onDown, opts);
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    window.addEventListener('mousemove', onMove, opts);
    return () => {
      window.clearTimeout(idle);
      window.clearTimeout(oursTimer);
      window.clearTimeout(quiet);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('scrollend', end);
      window.removeEventListener('wheel', onInput);
      window.removeEventListener('touchstart', onInput);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('mousedown', onInput);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
      window.removeEventListener('mousemove', onMove);
    };
  }, [sectionRef, bandRef, stageRef]);
}
