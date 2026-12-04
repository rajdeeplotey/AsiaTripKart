'use client';

import { useRef, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import type { OfferTab } from '@/data/offers';

type Props = {
  tabs: { id: OfferTab; label: string }[];
  value: OfferTab;
  /** dir: 1 when the new segment is to the right of the old one, -1 to the left. */
  onChange: (id: OfferTab, dir: 1 | -1) => void;
  idPrefix: string;
  panelId: string;
};

/**
 * "Offers for you" filter on phones and tablets (below 1024px, mobile M2; desktop keeps its pill tabs): a full-width
 * segmented control, 44px high, with equal segments and a "glass" thumb (offers-themed-passes.css .otp-seg). The thumb
 * slides to a tapped segment with a soft spring (CSS, ~380ms); it can also be pressed and dragged across the segments:
 * it follows the finger, grows slightly (1.04) while held and snaps to the nearest segment on release. The control
 * lets vertical page scrolling through (touch-action: pan-y), so a finger that starts on it can still scroll the page.
 * A tablist with arrow keys, Home and End, like the desktop tabs.
 */
export function OfferSegments({ tabs, value, onChange, idPrefix, panelId }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLSpanElement>(null);
  const index = Math.max(0, tabs.findIndex((t) => t.id === value));
  const drag = useRef<{ id: number; x0: number; from: number; w: number; moved: boolean } | null>(null);
  const swallowClick = useRef(false);

  const pick = (i: number) => {
    const next = tabs[i];
    if (!next || next.id === value) return;
    onChange(next.id, i > index ? 1 : -1);
  };

  const resetThumb = () => {
    const th = thumb.current;
    if (!th) return;
    th.style.transition = '';
    th.style.transform = '';
    th.removeAttribute('data-held');
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    swallowClick.current = false;
    if (e.button !== 0 || !thumb.current) return;
    // A drag starts only from the selected segment (where the thumb is); a press elsewhere is a tap on that segment.
    if (!(e.target as HTMLElement).closest('[aria-selected="true"]')) return;
    drag.current = { id: e.pointerId, x0: e.clientX, from: index * thumb.current.offsetWidth, w: thumb.current.offsetWidth, moved: false };
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current, th = thumb.current, el = root.current;
    if (!d || !th || !el || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x0;
    if (!d.moved) {
      if (Math.abs(dx) < 6) return;
      d.moved = true;
      el.setPointerCapture(d.id);
      th.style.transition = 'none';
      th.setAttribute('data-held', '');
    }
    const x = Math.max(0, Math.min((tabs.length - 1) * d.w, d.from + dx));
    th.style.transform = `translateX(${x}px) scale(1.04)`;
  };
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current, el = root.current;
    drag.current = null;
    if (!d || !d.moved) return;
    if (el?.hasPointerCapture(d.id)) el.releasePointerCapture(d.id);
    swallowClick.current = true; // the click after a drag must not pick the segment under the finger again
    const x = Math.max(0, Math.min((tabs.length - 1) * d.w, d.from + (e.clientX - d.x0)));
    const nearest = Math.round(x / d.w);
    // The thumb springs from where the finger left it to the nearest segment (the CSS transition comes back on).
    resetThumb();
    pick(nearest);
  };
  const onPointerCancel = () => {
    drag.current = null;
    resetThumb();
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const last = tabs.length - 1;
    const to = e.key === 'ArrowRight' ? (index + 1) % tabs.length : e.key === 'ArrowLeft' ? (index - 1 + tabs.length) % tabs.length : e.key === 'Home' ? 0 : e.key === 'End' ? last : -1;
    if (to < 0) return;
    e.preventDefault();
    pick(to);
    document.getElementById(`${idPrefix}-seg-${tabs[to]!.id}`)?.focus();
  };

  return (
    <div
      ref={root}
      role="tablist"
      aria-label="Offer type"
      className="otp-seg"
      style={{ '--n': tabs.length, '--i': index } as CSSProperties}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      onKeyDown={onKey}
    >
      <span ref={thumb} aria-hidden className="otp-seg__thumb" />
      {tabs.map((t, i) => (
        <button
          key={t.id}
          id={`${idPrefix}-seg-${t.id}`}
          type="button"
          role="tab"
          aria-selected={t.id === value}
          aria-controls={panelId}
          tabIndex={t.id === value ? 0 : -1}
          className="otp-seg__btn"
          onClick={() => {
            if (swallowClick.current) {
              swallowClick.current = false;
              return;
            }
            pick(i);
          }}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
