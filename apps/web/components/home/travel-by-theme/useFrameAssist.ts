'use client';

import { useEffect, type RefObject } from 'react';

/*
 * Travel by theme ("Horizon") framing, desktop only:
 *  1. Keeps --hdr-h (bottom edge of the stuck site header) up to date on the section, so its CSS can make the whole
 *     section exactly the screen's height under the header.
 *  2. "Settle": when a wheel, trackpad or scrollbar gesture ends with the section's top within 160px of the header's
 *     bottom edge (above or below), one short smooth scroll brings it exactly under the header, so the whole section
 *     is in view. It waits until there has been no scroll input for 200ms, runs once, and is cancelled by any new
 *     input. Further away it does nothing, so scrolling past is never held up. It never runs after keyboard scrolling
 *     (arrows, Page Down, Space: the visitor is reading down the page, and a held key pauses between repeats), nor
 *     with reduced motion.
 */

const IDLE_MS = 160; // gesture end where `scrollend` is missing: no scroll event for this long
const MIN_OFF = 6; // closer than this counts as aligned
const REARM_PX = 40; // after an assist, the visitor must move this far before the next one
const ASSIST_TIMEOUT_MS = 1500; // safety: stop treating the scroll as ours after this long
const QUIET_MS = 200; // the assist waits this long after the gesture ends, with no new input, before it moves
const RANGE_PX = 160; // it settles the section only when its top is this close to the header's bottom edge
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
  // 1. The header height as a CSS variable (the server render uses the CSS fallback).
  useEffect(() => {
    const section = sectionRef.current;
    const band = bandRef.current;
    if (!section || !band) return;
    const measure = () => {
      section.style.setProperty('--hdr-h', `${headerBottom()}px`);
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
      return section.getBoundingClientRect().height <= window.innerHeight - H + 8; // it fits under the header
    };

    const endOurs = () => {
      ours = false;
      window.clearTimeout(oursTimer);
    };

    const decide = () => {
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
      if (Math.abs(off) > RANGE_PX) return; // too far: the visitor is scrolling past
      ours = true;
      assistY = target;
      oursTimer = window.setTimeout(endOurs, ASSIST_TIMEOUT_MS);
      window.scrollTo({ top: target, behavior: 'smooth' });
    };

    const end = () => {
      window.clearTimeout(idle);
      if (ours) {
        endOurs();
        return;
      }
      if (!moving) return;
      if (pointerDown) {
        pending = true; // e.g. a scrollbar thumb still held: decide on release
        return;
      }
      moving = false;
      pending = false;

      window.clearTimeout(quiet);
      if (byKey) return; // keyboard scrolling: never
      quiet = window.setTimeout(decide, QUIET_MS);
    };

    const onScroll = () => {
      if (ours) {
        if (!hasScrollEnd) {
          window.clearTimeout(idle);
          idle = window.setTimeout(end, IDLE_MS);
        }
        return;
      }
      moving = true;
      if (!hasScrollEnd) {
        window.clearTimeout(idle);
        idle = window.setTimeout(end, IDLE_MS);
      }
    };

    // New input: a waiting assist is dropped. During an assist, the scroll is the visitor's again.
    const onInput = () => {
      window.clearTimeout(quiet);
      byKey = false;
      if (!ours) return;
      endOurs();
      moving = true;
    };
    const onKey = (e: KeyboardEvent) => {
      const key = KEYS.has(e.key) && !typing();
      onInput();
      if (key) {
        byKey = true;
        moving = true;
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
