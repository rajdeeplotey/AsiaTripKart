'use client';

import { X } from 'lucide-react';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Themed, useThemeScope } from '../ThemeScope';
import s from './sheet.module.css';

const MS = 300;

/**
 * A bottom sheet for phones and tablets (prompt M5): it rises from the bottom and leaves the same way (300ms, transform
 * only) whether closed by ×, Esc, a tap outside, the back gesture's equivalent (onClose from the page) or a drag down
 * on its top bar (past a quarter of its height, or a quick flick; otherwise it settles back). Focus moves in and is
 * kept inside, the page does not scroll behind it, and focus returns to the opener. Portal, so nothing clips it.
 */
export function Sheet({ open, onClose, title, children, footer, className }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; className?: string }) {
  const [shown, setShown] = useState(open);
  const [leaving, setLeaving] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const opener = useRef<Element | null>(null);
  const titleId = useId();
  const theme = useThemeScope();
  const close = useRef(onClose);
  close.current = onClose;

  // Mount on open; on close play the exit, then unmount.
  useEffect(() => {
    if (open) { setShown(true); setLeaving(false); return; }
    if (!shown) return;
    setLeaving(true);
    const t = window.setTimeout(() => { setShown(false); setLeaving(false); }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : MS);
    return () => window.clearTimeout(t);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!shown) return;
    opener.current = document.activeElement;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = 'hidden';
    requestAnimationFrame(() => panel.current?.focus({ preventScroll: true }));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); close.current(); return; }
      if (e.key !== 'Tab' || !panel.current) return;
      const items = [...panel.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter((el) => el.offsetParent);
      if (!items.length) return;
      const first = items[0]!, last = items[items.length - 1]!;
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      html.style.overflow = prev;
      (opener.current as HTMLElement | null)?.focus?.({ preventScroll: true });
    };
  }, [shown]);

  // Drag down on the top bar.
  const drag = useRef<{ y: number; t: number; dy: number } | null>(null);
  const onDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button')) return;
    drag.current = { y: e.clientY, t: performance.now(), dy: 0 };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    if (panel.current) panel.current.style.transition = 'none';
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || !panel.current) return;
    d.dy = Math.max(0, e.clientY - d.y);
    panel.current.style.transform = `translateY(${d.dy}px)`;
  };
  const onUp = () => {
    const d = drag.current;
    const el = panel.current;
    drag.current = null;
    if (!d || !el) return;
    el.style.removeProperty('transition');
    const fast = d.dy > 40 && d.dy / Math.max(1, performance.now() - d.t) > 0.6;
    if (d.dy > el.offsetHeight / 4 || fast) {
      el.style.transform = 'translateY(100%)';
      window.setTimeout(() => { el.style.removeProperty('transform'); close.current(); }, MS);
    } else el.style.removeProperty('transform');
  };

  if (!shown) return null;
  const sheet = (
    <div className={s.root} data-state={leaving ? 'leaving' : 'open'} role="presentation">
      <div className={s.backdrop} onClick={onClose} aria-hidden />
      <div ref={panel} className={`${s.panel}${className ? ` ${className}` : ''}`} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}>
        <div className={s.head} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
          <span className={s.grab} aria-hidden />
          <h2 id={titleId} className={s.title}>{title}</h2>
          <button type="button" className={s.close} onClick={onClose} aria-label="Close"><X aria-hidden size={20} /></button>
        </div>
        <div className={s.body}>{children}</div>
        {footer && <div className={s.foot}>{footer}</div>}
      </div>
    </div>
  );
  return createPortal(theme ? <Themed scope={theme}>{sheet}</Themed> : sheet, document.body);
}
