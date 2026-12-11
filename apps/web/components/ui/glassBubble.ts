'use client';

import { useCallback, useRef, type PointerEvent as ReactPointerEvent, type RefObject } from 'react';

/**
 * The sliding glass bubble, shared by the phone task bar (components/header/MobileTabBar.tsx) and the "Offers for you"
 * filter (components/OfferSegments.tsx). One element slides under a row of equal items; it is placed with the CSS
 * `translate` property in % of its own width (item i = i × 100%), so the server render already puts it on the right
 * item and nothing moves on first paint.
 * - glideBubble: from where it is to an item, 420ms with a soft spring (a very small overshoot), stretching like liquid
 *   on the way (scale 1.14 × 0.94 in the middle of the trip). Transform properties only (translate, scale).
 * - useBubbleDrag: press and slide. On press the bubble lifts (data-lifted, styled by each user); after 8px it follows
 *   the finger with no lag (pointer capture), the item under it is reported (onHover) and, if asked, a short vibration
 *   marks each new item (Android; iPhones have no vibration API). On release it springs to the nearest item, which is
 *   picked (onPick); released more than 40px above the row, it springs back to the current item and nothing is picked.
 *   Less than 8px is a tap: the item's own click handles it. The task bar widens that to 10px within 300ms and opens
 *   a touch tap on release itself (onTap, tapSlop), so a tap with a little finger movement is never lost.
 * Reduced motion: no stretch and no lift; a glide is a 150ms fade at the new place; press and slide still works.
 */
export const GLIDE_MS = 420;
export const GLIDE_EASE = 'cubic-bezier(.3, 1.4, .5, 1)';
const TAP_PX = 8;
const CANCEL_ABOVE_PX = 40;

export const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The bubble's current translateX in px (mid-animation too). */
function currentX(el: HTMLElement) {
  const t = getComputedStyle(el).translate;
  const x = parseFloat(t);
  return Number.isFinite(x) ? x : 0;
}

/** Glide the bubble to item `to` (a whole number) from where it is now. */
export function glideBubble(el: HTMLElement, to: number) {
  const from = `${currentX(el)}px`;
  const target = `${to * 100}%`;
  el.getAnimations().forEach((a) => a.cancel());
  el.style.translate = `${target} 0`;
  if (reducedMotion()) {
    el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: 'ease-out' });
    return;
  }
  el.animate([{ translate: `${from} 0` }, { translate: `${target} 0` }], { duration: GLIDE_MS, easing: GLIDE_EASE });
  el.animate([{ scale: '1 1' }, { scale: '1.14 0.94', offset: 0.45 }, { scale: '1 1' }], { duration: GLIDE_MS, easing: 'ease-in-out' });
}

/** Put the bubble on item `to` at once (no animation). */
export function placeBubble(el: HTMLElement, to: number) {
  el.getAnimations().forEach((a) => a.cancel());
  el.style.translate = `${to * 100}% 0`;
}

/** A tiny pop on the item's icon: 1 → 1.08 → 1 in 260ms (not with reduced motion). */
export function popIcon(el: Element | null | undefined) {
  if (!(el instanceof HTMLElement) || reducedMotion()) return;
  el.animate([{ scale: '1' }, { scale: '1.08' }, { scale: '1' }], { duration: 260, easing: 'ease-out' });
}

const canVibrate = () =>
  typeof navigator !== 'undefined' && 'vibrate' in navigator && /Android/i.test(navigator.userAgent);

type Drag = { id: number; x0: number; t0: number; moved: boolean; over: number; left: number; top: number; width: number; w: number };

/**
 * Press and slide on a row of `count` equal items. `row` is the element the items fill (the bubble's 0–100% track);
 * `current` is the item the bubble rests on. The returned handlers go on the element that receives the pointer
 * (the row or its frame); `swallowClick` tells the items' click handlers to ignore the click that ends a slide.
 */
export function useBubbleDrag({
  count,
  current,
  row,
  bubble,
  onPick,
  onHover,
  vibrate = false,
  pad = 0,
  onTap,
  tapSlop,
}: {
  count: number;
  current: number;
  row: RefObject<HTMLElement | null>;
  bubble: RefObject<HTMLElement | null>;
  onPick: (i: number) => void;
  onHover?: (i: number) => void;
  vibrate?: boolean;
  /** Inner padding of `row` around the items (px). */
  pad?: number;
  /** Touch and pen: a press that never became a slide opens its item from here, on release, instead of waiting for
   *  the browser's click (which a browser may drop when the finger moved a little). The click that follows is
   *  swallowed. Mouse and keyboard still use the items' own click. */
  onTap?: (i: number) => void;
  /** A press is still a tap while the finger has moved at most `px`, or at most TAP_PX after `ms` (the phone task
   *  bar: 10px within 300ms). Without it: TAP_PX. */
  tapSlop?: { px: number; ms: number };
}) {
  const drag = useRef<Drag | null>(null);
  const swallowClick = useRef(false);
  const latest = useRef({ count, current, onPick, onHover, vibrate, pad, onTap, tapSlop });
  latest.current = { count, current, onPick, onHover, vibrate, pad, onTap, tapSlop };

  const lift = (on: boolean) => {
    const b = bubble.current;
    if (!b) return;
    if (on && !reducedMotion()) b.setAttribute('data-lifted', '');
    else b.removeAttribute('data-lifted');
  };

  const follow = (d: Drag, clientX: number) => {
    const b = bubble.current;
    if (!b) return;
    // The bubble's centre under the finger, kept inside the row.
    const centre = Math.max(d.w / 2, Math.min(d.width - d.w / 2, clientX - d.left));
    b.style.translate = `${centre - d.w / 2}px 0`;
    const over = Math.max(0, Math.min(latest.current.count - 1, Math.floor(centre / d.w)));
    if (over !== d.over) {
      d.over = over;
      latest.current.onHover?.(over);
      if (latest.current.vibrate && canVibrate()) navigator.vibrate(8);
    }
  };

  const onPointerDown = useCallback((e: ReactPointerEvent<HTMLElement>) => {
    swallowClick.current = false;
    const r = row.current;
    if (e.button !== 0 || !r || !e.isPrimary) return;
    const rect = r.getBoundingClientRect();
    const p = latest.current.pad;
    const width = rect.width - 2 * p;
    drag.current = { id: e.pointerId, x0: e.clientX, t0: e.timeStamp, moved: false, over: latest.current.current, left: rect.left + p, top: rect.top, width, w: width / latest.current.count };
    lift(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [row]);

  const onPointerMove = useCallback((e: ReactPointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    if (!d.moved) {
      const dx = Math.abs(e.clientX - d.x0);
      const slop = latest.current.tapSlop;
      if (slop ? dx <= slop.px && (dx < TAP_PX || e.timeStamp - d.t0 < slop.ms) : dx < TAP_PX) return;
      d.moved = true;
      (e.currentTarget as HTMLElement).setPointerCapture(d.id);
      bubble.current?.getAnimations().forEach((a) => a.cancel());
    }
    follow(d, e.clientX);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bubble]);

  const end = useCallback((e: ReactPointerEvent<HTMLElement>, cancelled: boolean) => {
    const d = drag.current;
    drag.current = null;
    lift(false);
    if (!d || e.pointerId !== d.id) return;
    const el = e.currentTarget as HTMLElement;
    if (el.hasPointerCapture(d.id)) el.releasePointerCapture(d.id);
    if (!d.moved) {
      // A tap. With onTap (touch and pen), it opens here; otherwise the item's click does the rest.
      const tap = latest.current.onTap;
      if (!cancelled && tap && e.pointerType !== 'mouse') {
        swallowClick.current = true;
        // The browser's click for this tap comes at once, if at all; later clicks (the keyboard) are not swallowed.
        window.setTimeout(() => (swallowClick.current = false), 1000);
        tap(Math.max(0, Math.min(latest.current.count - 1, Math.floor((d.x0 - d.left) / d.w))));
      }
      return;
    }
    swallowClick.current = true;
    latest.current.onHover?.(-1);
    const b = bubble.current;
    const back = cancelled || e.clientY < d.top - CANCEL_ABOVE_PX;
    const to = back ? latest.current.current : d.over;
    if (b && to >= 0) glideBubble(b, to);
    if (!back && to !== latest.current.current) latest.current.onPick(to);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bubble]);

  const onPointerUp = useCallback((e: ReactPointerEvent<HTMLElement>) => end(e, false), [end]);
  const onPointerCancel = useCallback((e: ReactPointerEvent<HTMLElement>) => end(e, true), [end]);

  return { onPointerDown, onPointerMove, onPointerUp, onPointerCancel, swallowClick };
}
