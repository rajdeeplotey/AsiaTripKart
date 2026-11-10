'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { track } from '@/lib/analytics';
import { badgeText, emitWishFx, onWishFx, useWishlist, wishlist, type WishItem } from '@/lib/wishlist';
import s from './wishlist.module.css';

const COLORS = ['var(--brand-accent)', 'var(--brand-gold)', 'var(--danger)'];
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const TOAST_MS = 3000;

/** Visible wishlist target to fly to: the tab bar heart on phones/tablets, the header heart on desktop. */
function findTarget(): HTMLElement | null {
  for (const el of document.querySelectorAll<HTMLElement>('[data-wishlist-target]')) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight) return el;
  }
  return null;
}

/** Thumbnail flies along a curve from the heart to the target, shrinking and fading (Web Animations API). */
function fly(src: string, from: DOMRect, target: HTMLElement) {
  const to = target.getBoundingClientRect();
  const a = { x: from.left + from.width / 2, y: from.top + from.height / 2 };
  const b = { x: to.left + to.width / 2, y: to.top + to.height / 2 };
  const c = { x: (a.x + b.x) / 2 + (b.x > a.x ? -40 : 40), y: Math.min(a.y, b.y) - 140 };
  const img = document.createElement('img');
  img.src = src;
  img.alt = '';
  img.className = s.flyer ?? '';
  document.body.appendChild(img);
  const frames: Keyframe[] = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12, u = 1 - t;
    const x = u * u * a.x + 2 * u * t * c.x + t * t * b.x;
    const y = u * u * a.y + 2 * u * t * c.y + t * t * b.y;
    frames.push({ transform: `translate(${x}px, ${y}px) scale(${1 - t * 0.55})`, opacity: t < 0.8 ? 1 : 1 - (t - 0.8) * 4 });
  }
  emitWishFx({ type: 'flight-start' });
  const anim = img.animate(frames, { duration: 650, easing: 'cubic-bezier(.45, .05, .35, 1)', fill: 'forwards' });
  anim.onfinish = () => { img.remove(); emitWishFx({ type: 'flight-land' }); };
}

type Burst = { id: number; x: number; y: number };
type Toast = { id: number; kind: 'saved' | 'removed'; item: WishItem };

/**
 * One per page (mounted by the Header): burst + ring and the flying thumbnail on save, the iOS-style toast, and a
 * polite live region announcing "Saved to wishlist" / "Removed from wishlist".
 */
export function WishlistHost() {
  const [mounted, setMounted] = useState(false);
  const [bursts, setBursts] = useState<Burst[]>([]);
  const [toast, setToast] = useState<Toast | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [live, setLive] = useState('');
  const timer = useRef<number | undefined>(undefined);
  const paused = useRef(false);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  useEffect(() => setMounted(true), []);

  const close = () => {
    setLeaving(true);
    window.setTimeout(() => { setToast(null); setLeaving(false); setOffset({ x: 0, y: 0 }); }, reduced() ? 0 : 240);
  };
  const arm = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => { if (!paused.current) close(); }, TOAST_MS);
  };

  useEffect(() => onWishFx((e) => {
    if (e.type === 'saved') {
      setLive('Saved to wishlist');
      if (e.from && !reduced()) {
        const id = Date.now();
        setBursts((b) => [...b, { id, x: e.from!.left + e.from!.width / 2, y: e.from!.top + e.from!.height / 2 }]);
        window.setTimeout(() => setBursts((b) => b.filter((x) => x.id !== id)), 600);
        const target = findTarget();
        if (target) fly(e.item.image, e.from, target);
      }
      setLeaving(false);
      setOffset({ x: 0, y: 0 });
      setToast({ id: Date.now(), kind: 'saved', item: e.item });
      track('wishlist_add', { id: e.item.id });
    } else if (e.type === 'removed') {
      setLive('Removed from wishlist');
      if (!e.silent) { setLeaving(false); setOffset({ x: 0, y: 0 }); setToast({ id: Date.now(), kind: 'removed', item: e.item }); }
      track('wishlist_remove', { id: e.item.id });
    } else if (e.type === 'restored') {
      setLive('Restored to wishlist');
    }
  }), []);

  // Each new toast restarts the 3s auto-dismiss (arm/close only use refs and setters, so toast is the only dependency).
  useEffect(() => { if (toast) arm(); return () => window.clearTimeout(timer.current); }, [toast]);

  // Swipe up or sideways to dismiss (touch / pen); pauses while touched.
  const onDown = (e: React.PointerEvent) => { paused.current = true; if (e.pointerType !== 'mouse') drag.current = { x: e.clientX, y: e.clientY }; };
  const onMove = (e: React.PointerEvent) => { if (drag.current) setOffset({ x: e.clientX - drag.current.x, y: Math.min(0, e.clientY - drag.current.y) }); };
  const onUp = () => {
    paused.current = false;
    const d = offset;
    drag.current = null;
    if (Math.abs(d.x) > 70 || d.y < -28) close();
    else { setOffset({ x: 0, y: 0 }); arm(); }
  };

  if (!mounted) return null;
  return createPortal(
    <>
      <p className="sr-only" role="status" aria-live="polite">{live}</p>
      {bursts.map((b) => (
        <span key={b.id} className={s.fx} style={{ left: b.x, top: b.y }} aria-hidden>
          <span className={s.ring} />
          {Array.from({ length: 8 }, (_, i) => (
            <span key={i} className={s.particle} style={{ '--a': `${i * 45 + 10}deg`, '--c': COLORS[i % 3], '--d': `${20 + (i % 3) * 5}px` } as React.CSSProperties} />
          ))}
        </span>
      ))}
      {toast && (
        <div
          key={toast.id}
          className={`${s.toast} ${leaving ? s.toastOut : ''}`}
          role="region"
          aria-label="Wishlist"
          style={offset.x || offset.y ? { translate: `${offset.x}px ${offset.y}px`, opacity: Math.max(0.3, 1 - Math.abs(offset.x) / 200) } : undefined}
          onPointerEnter={() => { paused.current = true; }}
          onPointerLeave={() => { paused.current = false; if (!drag.current) arm(); }}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        >
          <span className={s.thumb}><Image src={toast.item.image} alt="" fill sizes="46px" /></span>
          <span className={s.toastText}>
            <strong>{toast.kind === 'saved' ? 'Saved to Wishlist' : 'Removed from Wishlist'}</strong>
            <span>{toast.item.title}</span>
          </span>
          {toast.kind === 'saved' ? (
            <Link href="/wishlist" className={s.toastBtn} onClick={close}>View</Link>
          ) : (
            <button type="button" className={`${s.toastBtn} ${s.toastUndo}`} onClick={() => { wishlist.restore(toast.item); close(); }}>Undo</button>
          )}
        </div>
      )}
    </>,
    document.body,
  );
}

/** Count for a badge, held back while a thumbnail is in flight, then bumped when it lands. */
export function useWishBadge() {
  const { count } = useWishlist();
  const [shown, setShown] = useState(0);
  const [bump, setBump] = useState(0);
  const pending = useRef(false);
  const latest = useRef(count);
  const prev = useRef(0);
  latest.current = count;

  useEffect(() => onWishFx((e) => {
    if (e.type === 'flight-start') pending.current = true;
    if (e.type === 'flight-land') { pending.current = false; setShown(latest.current); prev.current = latest.current; setBump((b) => b + 1); }
  }), []);

  useEffect(() => {
    if (pending.current) {
      const t = window.setTimeout(() => { if (pending.current) { pending.current = false; setShown(latest.current); prev.current = latest.current; } }, 1200);
      return () => window.clearTimeout(t);
    }
    if (count > prev.current && prev.current !== 0) setBump((b) => b + 1);
    prev.current = count;
    setShown(count);
  }, [count]);

  return { count: shown, text: badgeText(shown), bump };
}

export { s as wishlistStyles };
