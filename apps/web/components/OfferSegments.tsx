'use client';

import { useLayoutEffect, useRef, type CSSProperties, type KeyboardEvent } from 'react';
import type { OfferTab } from '@/data/offers';
import { glideBubble, placeBubble, useBubbleDrag } from '@/components/ui/glassBubble';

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
 * moves exactly as the task bar's bubble (components/ui/glassBubble.ts, shared): a tap glides it to the segment with a
 * soft spring and a liquid stretch; pressed and slid, it follows the finger (grown slightly while held) and the
 * nearest segment is chosen on release. The control lets vertical page scrolling through (touch-action: pan-y), so a
 * finger that starts on it can still scroll the page. A tablist with arrow keys, Home and End, like the desktop tabs.
 */
export function OfferSegments({ tabs, value, onChange, idPrefix, panelId }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLSpanElement>(null);
  const index = Math.max(0, tabs.findIndex((t) => t.id === value));
  const shown = useRef(index);

  const pick = (i: number) => {
    const next = tabs[i];
    if (!next || next.id === value) return;
    if (thumb.current && i !== shown.current) glideBubble(thumb.current, i);
    shown.current = i;
    onChange(next.id, i > index ? 1 : -1);
  };

  const drag = useBubbleDrag({
    count: tabs.length,
    current: index,
    row: root,
    pad: 4, // .otp-seg --pad
    bubble: thumb,
    onPick: (i) => {
      shown.current = i;
      const next = tabs[i];
      if (next && next.id !== value) onChange(next.id, i > index ? 1 : -1);
    },
  });

  // Changed from elsewhere: the thumb goes to the selected segment at once.
  useLayoutEffect(() => {
    if (thumb.current && shown.current !== index) placeBubble(thumb.current, index);
    shown.current = index;
  }, [index]);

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
      onPointerDown={drag.onPointerDown}
      onPointerMove={drag.onPointerMove}
      onPointerUp={drag.onPointerUp}
      onPointerCancel={drag.onPointerCancel}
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
            if (drag.swallowClick.current) {
              drag.swallowClick.current = false;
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
