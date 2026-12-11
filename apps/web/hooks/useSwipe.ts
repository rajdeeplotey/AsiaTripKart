'use client';

import { useEffect, useRef, type RefObject } from 'react';

/** The least sideways travel that counts as a swipe, and how much more sideways than up or down it must be. */
const SWIPE_PX = 40;
const SIDEWAYS = 1.2;
/** Movement under this is still a press (a tap or click on a link inside keeps working). */
const SLOP_PX = 8;
/** A click this soon after a swipe ended belongs to the swipe, never to the link or button under it. */
const SWALLOW_MS = 400;

/**
 * A horizontal swipe on `ref`, by finger or by mouse (press and drag sideways, owner's request): onSwipe(1) for a swipe
 * to the left (the next one), onSwipe(-1) for a swipe to the right. Vertical page scrolling and pinch zoom pass through
 * (touch-action: pan-y pinch-zoom). While a mouse drags, no text is selected and the cursor is a closed hand; the click
 * that ends a swipe opens nothing, and links and photos inside are never picked up by the browser's own drag.
 * `enabled` is read at each press (for example: only in one layout).
 */
export function useSwipe(ref: RefObject<HTMLElement | null>, onSwipe: (dir: 1 | -1) => void, enabled: () => boolean = () => true) {
  const cb = useRef({ onSwipe, enabled });
  cb.current = { onSwipe, enabled };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.touchAction = 'pan-y pinch-zoom';
    let start: { x: number; y: number; id: number; mouse: boolean; moved: boolean } | null = null;
    let swipedAt = -1e9;
    const reset = () => {
      if (start?.mouse && start.moved) {
        if (el.hasPointerCapture(start.id)) el.releasePointerCapture(start.id);
        el.style.cursor = '';
        el.style.userSelect = '';
      }
      start = null;
    };
    const down = (e: PointerEvent) => {
      reset();
      if (!e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0) || !cb.current.enabled()) return;
      if ((e.target as Element).closest?.('input, textarea, select, [contenteditable]')) return;
      start = { x: e.clientX, y: e.clientY, id: e.pointerId, mouse: e.pointerType === 'mouse', moved: false };
    };
    const move = (e: PointerEvent) => {
      if (!start || e.pointerId !== start.id || start.moved) return;
      const dx = e.clientX - start.x;
      if (Math.abs(dx) < SLOP_PX || Math.abs(dx) < Math.abs(e.clientY - start.y)) return;
      start.moved = true;
      if (start.mouse) {
        el.setPointerCapture(start.id);
        el.style.cursor = 'grabbing';
        el.style.userSelect = 'none';
        window.getSelection()?.removeAllRanges();
      }
    };
    const up = (e: PointerEvent) => {
      const s = start;
      if (!s || e.pointerId !== s.id) return;
      reset();
      if (!s.moved) return;
      const dx = e.clientX - s.x;
      if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < Math.abs(e.clientY - s.y) * SIDEWAYS) return;
      swipedAt = e.timeStamp;
      cb.current.onSwipe(dx < 0 ? 1 : -1);
    };
    const cancel = (e: PointerEvent) => {
      if (start && e.pointerId === start.id) reset();
    };
    const click = (e: MouseEvent) => {
      if (e.timeStamp - swipedAt > SWALLOW_MS) return;
      e.preventDefault();
      e.stopPropagation();
    };
    const drag = (e: DragEvent) => e.preventDefault();
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', cancel);
    el.addEventListener('click', click, true);
    el.addEventListener('dragstart', drag);
    return () => {
      reset();
      el.style.touchAction = '';
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', cancel);
      el.removeEventListener('click', click, true);
      el.removeEventListener('dragstart', drag);
    };
  }, [ref]);
}
