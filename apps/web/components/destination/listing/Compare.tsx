'use client';

import Image from '@/components/ui/Image';
import Link from 'next/link';
import { X } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { InclusionKey, Package } from '@/data/destinations/types';
import { track } from '@/lib/analytics';
import { durationLabel, fromPrice, inr, packageHref } from '@/lib/trips';
import { useDest } from '../DestinationContext';
import { INCLUSION_META } from '../PackageCard';
import { Dialog } from '../ui/Dialog';
import { Sheet } from '../ui/Sheet';
import { useEdgeFades } from './EdgeFades';
import u from '../ui/ui.module.css';
import s from './listing.module.css';

export const MAX_COMPARE = 3;
const SWIPE_MS = 300;

/** True below 1024px (phones and tablets): compare works by touch there (prompt M5); desktop keeps its tick boxes. */
export function useTouchCompare() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1023.98px)');
    const sync = () => setOn(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);
  return on;
}

/** A short vibration where the phone has one (Android Chrome after the visitor's first tap). iPhones have none. */
export function buzz(ms = 12) {
  try {
    const nav = navigator as Navigator & { userActivation?: { hasBeenActive: boolean } };
    if ('vibrate' in navigator && (!nav.userActivation || nav.userActivation.hasBeenActive)) navigator.vibrate(ms);
  } catch { /* no vibration */ }
}

type Row = { label: string; cell: (p: Package) => ReactNode; text: (p: Package) => string; price?: boolean };
const ROWS: Row[] = [
  { label: 'Duration', cell: (p) => durationLabel(p), text: (p) => durationLabel(p) },
  { label: 'Cities', cell: (p) => p.cities.map((c) => `${c.nights}N ${c.name}`).join(' · '), text: (p) => p.cities.map((c) => `${c.nights}N ${c.name}`).join(' · ') },
  { label: 'Trip type', cell: (p) => (p.tripType ? p.tripType + (p.groupSize ? ` (${p.groupSize})` : '') : '–'), text: (p) => p.tripType ?? '' },
  { label: 'Hotels', cell: (p) => p.hotelsByTier[p.defaultTier]?.map((h) => `${h.name} ${h.stars}★`).join(', ') ?? '–', text: (p) => p.hotelsByTier[p.defaultTier]?.map((h) => h.name).join() ?? '' },
  { label: 'Inclusions', cell: (p) => (Object.keys(INCLUSION_META) as InclusionKey[]).filter((k) => p.inclusions[k]).map((k) => INCLUSION_META[k].label).join(' · ') + (p.flightsIncluded ? ' · Flights included' : ' · Flights optional'), text: (p) => (Object.keys(INCLUSION_META) as InclusionKey[]).filter((k) => p.inclusions[k]).join() + p.flightsIncluded },
  { label: 'Price from', cell: (p) => <><strong>{inr(fromPrice(p))}</strong> per adult<br /><small>{p.taxes ? <>twin sharing · taxes {p.taxes}</> : 'twin sharing'}</small></>, text: (p) => String(fromPrice(p)), price: true },
];

/**
 * The compare screen. Desktop: the centred dialog with the wide table, as before. Below 1024px (prompt M5): a bottom
 * sheet; the trips' photo-and-name row stays in view while scrolling down, the row labels (84px) while swiping sideways;
 * two trips fit side by side on a 393px phone, a third is a swipe away (snapping column by column, an edge fade while
 * it is hidden). Cells of a row where the trips differ are tinted gently (the price row a little more). "View trip"
 * buttons stay in one row at the bottom, one under each trip.
 */
export function CompareModal({ items, open, onClose, touch }: { items: Package[]; open: boolean; onClose: () => void; touch: boolean }) {
  const { config, img } = useDest();
  const title = `Compare ${items.length} ${config.name} trips`;
  if (touch) {
    return (
      <Sheet open={open} onClose={onClose} title={title}>
        <CompareSheetTable items={items} />
      </Sheet>
    );
  }
  const rows = ROWS;
  return (
    <Dialog open={open} onClose={onClose} title={title} size="xl">
      <div className={s.compareScroll}>
        <table className={s.compareTable}>
          <thead>
            <tr>
              <th scope="col"><span className="sr-only">Detail</span></th>
              {items.map((p) => {
                const im = img(p.images[0]!);
                return (
                  <th key={p.slug} scope="col">
                    <span className={s.compareThumb}><Image src={im.src} alt="" fill sizes="220px" /></span>
                    <span className={s.compareName}>{p.title}</span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label}>
                <th scope="row">{r.label}</th>
                {items.map((p) => <td key={p.slug}>{r.cell(p)}</td>)}
              </tr>
            ))}
            <tr>
              <th scope="row"><span className="sr-only">Open</span></th>
              {items.map((p) => <td key={p.slug}><Link href={packageHref(p)} className={`${u.btn} ${u.btnPrimary} ${u.btnSm}`}>View trip</Link></td>)}
            </tr>
          </tbody>
        </table>
      </div>
    </Dialog>
  );
}

/** The touch compare table, mounted with the sheet (so its edge fade measures the real row). */
function CompareSheetTable({ items }: { items: Package[] }) {
  const { img } = useDest();
  const scroller = useRef<HTMLDivElement>(null);
  useEdgeFades(scroller);
  return (
      <>
        <div ref={scroller} className={s.cmpScroll} style={{ '--cmp-n': items.length } as CSSProperties}>
          <table className={s.cmpTable}>
            <thead>
              <tr>
                <th scope="col" className={s.cmpCorner}><span className="sr-only">Detail</span></th>
                {items.map((p) => {
                  const im = img(p.images[0]!);
                  return (
                    <th key={p.slug} scope="col" className={s.cmpTrip}>
                      <span className={s.cmpThumb}><Image src={im.src} alt="" fill sizes="160px" /></span>
                      <span className={s.cmpName}>{p.title}</span>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r) => {
                const differ = new Set(items.map(r.text)).size > 1;
                return (
                  <tr key={r.label} className={r.price ? s.cmpPrice : undefined} data-differ={differ ? '' : undefined}>
                    <th scope="row">{r.label}</th>
                    {items.map((p) => <td key={p.slug}>{r.cell(p)}</td>)}
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row"><span className="sr-only">Open</span></th>
                {items.map((p) => <td key={p.slug}><Link href={packageHref(p)} className={`${u.btn} ${u.btnPrimary} ${u.btnSm} ${s.cmpGo}`}>View trip</Link></td>)}
              </tr>
            </tfoot>
          </table>
        </div>
        <span className={s.cmpFade} aria-hidden />
      </>
  );
}

/**
 * The compare bar: the selected trips as small photos with their own remove buttons and "Compare (n)", as before.
 * Below 1024px (prompt M5): an × at its top-right corner closes compare; it can be swiped away (it follows the finger;
 * left or right it slides out that way, down it tucks behind the quote bar, or the tab bar when the quote bar is away;
 * released before a third of the way it settles back), 300ms. It sits above the quote bar and glides down to just above
 * the tab bar when the quote bar tucks away (html[data-quote-bar], QuoteCard.tsx). `nudge` (a changing number) shakes
 * it with the message "You can compare up to 3 trips".
 */
export function CompareTray({ items, onRemove, onClose, nudge, touch }: { items: Package[]; onRemove: (slug: string) => void; onClose: () => void; nudge: number; touch: boolean }) {
  const { img } = useDest();
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState(false);
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!nudge || !bar.current) return;
    const el = bar.current;
    el.removeAttribute('data-nudge');
    void el.offsetWidth;
    el.setAttribute('data-nudge', '');
    setMsg(true);
    const t = window.setTimeout(() => setMsg(false), 2200);
    return () => window.clearTimeout(t);
  }, [nudge]);

  // Swipe to close (touch, below 1024px).
  const drag = useRef<{ x: number; y: number; dx: number; dy: number; axis: 'x' | 'y' | null; id: number } | null>(null);
  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!touch || e.pointerType === 'mouse') return;
    drag.current = { x: e.clientX, y: e.clientY, dx: 0, dy: 0, axis: null, id: e.pointerId };
  };
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const el = bar.current;
    if (!d || !el) return;
    d.dx = e.clientX - d.x;
    d.dy = e.clientY - d.y;
    if (!d.axis) {
      if (Math.hypot(d.dx, d.dy) < 8) return;
      d.axis = Math.abs(d.dx) > Math.abs(d.dy) ? 'x' : 'y';
      el.setPointerCapture(d.id);
      el.style.transition = 'none';
    }
    el.style.transform = d.axis === 'x' ? `translateX(${d.dx}px)` : `translateY(${Math.max(0, d.dy)}px)`;
  };
  const onUp = () => {
    const d = drag.current;
    const el = bar.current;
    drag.current = null;
    if (!d || !el || !d.axis) return;
    el.style.removeProperty('transition');
    const far = d.axis === 'x' ? Math.abs(d.dx) > el.offsetWidth / 3 : d.dy > el.offsetHeight / 3;
    if (!far) { el.style.removeProperty('transform'); return; }
    el.style.transform = d.axis === 'x' ? `translateX(${d.dx > 0 ? '' : '-'}${window.innerWidth}px)` : `translateY(${el.offsetHeight + 16}px)`;
    window.setTimeout(onClose, SWIPE_MS);
  };
  // A click right after a swipe is not a tap on a button.
  const onClickCapture = (e: React.MouseEvent) => { if (bar.current?.style.transform) { e.preventDefault(); e.stopPropagation(); } };

  if (!items.length) return null;
  return (
    <>
      <div
        ref={bar} className={s.tray} role="region" aria-label="Compare trips"
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onClickCapture={onClickCapture}
      >
        <ul>
          {items.map((p) => {
            const im = img(p.images[0]!);
            return (
              <li key={p.slug}>
                <span className={s.trayThumb}><Image src={im.src} alt="" fill sizes="56px" /></span>
                <span className={s.trayName}>{p.title}</span>
                <button type="button" aria-label={`Remove ${p.title} from compare`} onClick={() => onRemove(p.slug)}><X aria-hidden size={14} /></button>
              </li>
            );
          })}
        </ul>
        <button type="button" className={`${u.btn} ${u.btnPrimary} ${u.btnSm}`} disabled={items.length < 2} onClick={() => { setOpen(true); track('compare_open', { count: items.length }); }}>
          {items.length < 2 ? 'Pick 1 more' : `Compare (${items.length})`}
        </button>
        <button type="button" className={s.trayClose} aria-label="Close compare" onClick={onClose}><X aria-hidden size={14} strokeWidth={2.6} /></button>
        {msg && <p className={s.trayMsg} role="status">You can compare up to {MAX_COMPARE} trips</p>}
      </div>
      <CompareModal items={items} open={open} onClose={() => setOpen(false)} touch={touch} />
    </>
  );
}

/** "Compare closed · Undo", 4 seconds, above the bars. */
export function UndoToast({ onUndo, onDone }: { onUndo: () => void; onDone: () => void }) {
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    const t = window.setTimeout(() => done.current(), 4000);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <div className={s.undo} role="status">
      <span>Compare closed</span>
      <button type="button" onClick={onUndo}>Undo</button>
    </div>
  );
}

/**
 * The moment touch-and-hold starts compare: the rest of the page dims a little and softly blurs (the held card stays
 * above it, PackageCard `lifted`), and a small pop-up by the card says what happened. The dim clears after about a
 * second or on any tap; the pop-up a little later.
 */
export function HoldLayer({ rect, onDone }: { rect: DOMRect; onDone: () => void }) {
  const [dim, setDim] = useState(true);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    const clear = () => setDim(false);
    const t1 = window.setTimeout(clear, 1000);
    const t2 = window.setTimeout(() => done.current(), 2000);
    window.addEventListener('pointerdown', clear, { capture: true, once: true });
    return () => { window.clearTimeout(t1); window.clearTimeout(t2); window.removeEventListener('pointerdown', clear, true); };
  }, []);
  const above = rect.top > 140;
  const style = { top: above ? rect.top - 12 : Math.min(window.innerHeight - 120, rect.bottom + 12) } as CSSProperties;
  return (
    <>
      <div className={s.holdDim} data-on={dim ? '' : undefined} aria-hidden />
      <p className={s.holdPop} data-above={above ? '' : undefined} style={style} role="status">
        <b>Added to compare</b> · Tap other trips to add them
      </p>
    </>
  );
}
