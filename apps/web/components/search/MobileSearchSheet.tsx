'use client';

import { X } from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import s from './mobile-search-sheet.module.css';

const FOCUSABLE = 'a[href], button:not([disabled]), input, select';
/** Same duration as the opening slide (the old .animate-sheet: 250ms). */
const SLIDE_MS = 250;

type Content = { title: string; footerLabel: string; focusOnOpen: boolean; children: React.ReactNode };

function reducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Full-screen sheet. Rendered in <body> so it sits above the header and tab bar, outside the hero's stacking context.
 *
 * Stays mounted while it slides out: `open` false starts the closing slide (the opening one reversed), and the sheet
 * leaves the page when it ends, then calls `onExited` (where the opener gets focus back). Reopened mid-slide, it turns
 * around from where it is. It keeps showing its last content while closing, so the parent can clear its state at once.
 */
export function MobileSearchSheet({
  open,
  title,
  footerLabel,
  focusOnOpen = true,
  onClose,
  onSubmit,
  onExited,
  children,
}: {
  open: boolean;
  title: string;
  footerLabel: string;
  focusOnOpen?: boolean;
  onClose: () => void;
  onSubmit: () => void;
  onExited?: () => void;
  children: React.ReactNode;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  // mounted: on the page (open or closing). shown: slid up (transform 0).
  const [mounted, setMounted] = useState(open);
  const [shown, setShown] = useState(false);
  const fallback = useRef<number | undefined>(undefined);
  const content = useRef<Content>({ title, footerLabel, focusOnOpen, children });
  if (open) content.current = { title, footerLabel, focusOnOpen, children };
  const c = content.current;

  const finishClose = useCallback(() => {
    window.clearTimeout(fallback.current);
    fallback.current = undefined;
    setMounted(false);
    onExited?.();
  }, [onExited]);

  useLayoutEffect(() => {
    if (open) {
      const wasClosing = fallback.current !== undefined;
      window.clearTimeout(fallback.current);
      fallback.current = undefined;
      // Reopened mid-slide: turn around at once, from where it has got to (the transition starts from there).
      if (wasClosing) setShown(true);
      // First open: mount slid down; the effect below slides it up on the next frame, so the start is painted first.
      else if (!mounted) setMounted(true);
      return;
    }
    if (!mounted) return;
    if (reducedMotion()) {
      setShown(false);
      finishClose();
      return;
    }
    setShown(false);
    fallback.current = window.setTimeout(finishClose, SLIDE_MS + 100);
  }, [open, mounted, finishClose]);

  // First frame after mounting: start the opening slide.
  useEffect(() => {
    if (!mounted || !open || shown) return;
    if (reducedMotion()) {
      setShown(true);
      return;
    }
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setShown(true));
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [mounted, open, shown]);

  useEffect(() => () => window.clearTimeout(fallback.current), []);

  // Page scroll stays locked until the sheet has fully left.
  useEffect(() => {
    if (!mounted) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mounted]);

  useEffect(() => {
    if (open && c.focusOnOpen) closeRef.current?.focus();
  }, [open, c.focusOnOpen, c.title]);

  // Escape and the Tab trap only while open (not while sliding out).
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key !== 'Tab' || !panelRef.current) return;
      const items = panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE);
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!mounted) return null;

  return createPortal(
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label={c.title}
      aria-hidden={open ? undefined : true}
      className={`${s.sheet} ${shown ? s.shown : ''} ${open ? '' : s.closing} fixed inset-0 z-drawer flex flex-col bg-white text-[#14110F] [--focus-ring:#14110F] [font-family:var(--font-manrope)] lg:hidden`}
      onTransitionEnd={(e) => {
        if (e.target === e.currentTarget && e.propertyName === 'transform' && !open) finishClose();
      }}
    >
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#E3DDD5] pl-4 pr-2">
        <h2 className="font-[inherit] text-[1.125rem] font-bold text-[#14110F]">{c.title}</h2>
        <button ref={closeRef} type="button" aria-label="Close" onClick={onClose} className="grid h-11 w-11 place-items-center rounded-full">
          <X aria-hidden size={24} />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-2">{c.children}</div>
      <div className="shrink-0 border-t border-[#E3DDD5] p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
        <button type="button" onClick={onSubmit} className="h-[3.375rem] w-full rounded-xl bg-[#C4401A] text-[1rem] font-bold text-white transition-colors hover:bg-[#A8361A]">
          {c.footerLabel}
        </button>
      </div>
    </div>,
    document.body,
  );
}
