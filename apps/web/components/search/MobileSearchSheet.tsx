'use client';

import { X } from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import s from './mobile-search-sheet.module.css';

const FOCUSABLE = 'a[href], button:not([disabled]), input, select';
/** The grow from the search capsule into the screen (and back on close). */
const GROW_MS = 280;
const GROW_EASE = 'cubic-bezier(0.2, 0.8, 0.2, 1)';
/** The capsule's corner radius, so the white layer starts as the capsule itself. */
const CAPSULE_R = 23;

type Content = { title: string; footerLabel: string; focusOnOpen: boolean; children: React.ReactNode };
type Box = { top: number; left: number; width: number; height: number; keyboard: boolean };

function reducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** The part of the screen the visitor can see: the visual viewport (above the on-screen keyboard), not 100vh. */
function visibleBox(): Box {
  const vv = window.visualViewport;
  const full = window.innerHeight;
  if (!vv) return { top: 0, left: 0, width: window.innerWidth, height: full, keyboard: false };
  return { top: vv.offsetTop, left: vv.offsetLeft, width: vv.width, height: vv.height, keyboard: vv.height < full - 120 };
}

/** Is this element a scroll area of the sheet that can still scroll the way the finger is moving? */
function canScroll(el: Element | null, dy: number) {
  const area = el?.closest<HTMLElement>('[data-sheet-scroll]');
  if (!area || area.scrollHeight <= area.clientHeight + 1) return false;
  if (dy > 0) return area.scrollTop > 0; // finger down: content moves down, needs room above
  if (dy < 0) return area.scrollTop + area.clientHeight < area.scrollHeight - 1;
  return true;
}

/**
 * Full-screen search screen (phones and tablets). Rendered in <body> so it sits above the header and tab bar, outside
 * the hero's stacking context.
 *
 * - It is exactly the visible part of the screen (window.visualViewport: its height and offset, followed on its resize
 *   and scroll events), so with the on-screen keyboard up the title, ✕ and typing box stay at the top, only the list
 *   scrolls, and the button sits just above the keyboard.
 * - It opens in place (nothing is ever below the screen), so focusing the typing box never makes the browser scroll:
 *   a white layer grows out of the search capsule (`growFrom`) into the screen and the content fades in, 280ms; closing
 *   plays the same backwards. Reduced motion: no grow.
 * - The page behind is locked while it is on the page: its scroll position is noted, kept (any scroll is undone at
 *   once, touch moves outside the list are stopped) and put back exactly when the screen has gone.
 * - A history entry is added while open, so the phone's back gesture closes the screen instead of leaving the page.
 *   `historyTaken` (set by the opener just before it navigates with router.replace) leaves that entry to the router.
 *
 * Stays mounted while it closes: `open` false starts the closing animation, and the screen leaves the page when it ends,
 * then calls `onExited` (where the opener gets focus back). Reopened mid-close, it turns around from where it is. It
 * keeps showing its last content while closing, so the parent can clear its state at once.
 */
export function MobileSearchSheet({
  open,
  title,
  footerLabel,
  focusOnOpen = true,
  growFrom,
  historyTaken,
  onClose,
  onSubmit,
  onExited,
  children,
}: {
  open: boolean;
  title: string;
  footerLabel: string;
  focusOnOpen?: boolean;
  growFrom?: () => DOMRect | null;
  historyTaken?: React.MutableRefObject<boolean>;
  onClose: () => void;
  onSubmit: () => void;
  onExited?: () => void;
  children: React.ReactNode;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [mounted, setMounted] = useState(open);
  const [box, setBox] = useState<Box | null>(null);
  const anims = useRef<Animation[]>([]);
  const closing = useRef(false);
  const content = useRef<Content>({ title, footerLabel, focusOnOpen, children });
  if (open) content.current = { title, footerLabel, focusOnOpen, children };
  const c = content.current;
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // The page's scroll position when the screen opened, and its path (no restoring on a page navigated to).
  const saved = useRef<{ y: number; path: string } | null>(null);
  const popped = useRef(false);

  const finishClose = useCallback(() => {
    closing.current = false;
    anims.current.forEach((a) => a.cancel());
    anims.current = [];
    setMounted(false);
    onExited?.();
  }, [onExited]);

  if (open && !mounted) {
    // Mount in the same render as the tap, so the typing box can take focus (and the keyboard open) within it.
    setMounted(true);
  }

  useLayoutEffect(() => {
    if (!mounted) return;
    if (open) {
      if (closing.current) {
        // Reopened mid-close: turn the running animations around.
        closing.current = false;
        anims.current.forEach((a) => {
          a.onfinish = null;
          a.playbackRate = 1;
          if (a.playState !== 'running') a.play();
        });
        return;
      }
      return;
    }
    // Closing. Blur the typing box first (the keyboard goes down while the screen shrinks away).
    if (panelRef.current?.contains(document.activeElement)) (document.activeElement as HTMLElement).blur();
    if (!anims.current.length || reducedMotion()) {
      finishClose();
      return;
    }
    closing.current = true;
    anims.current.forEach((a) => {
      a.playbackRate = -1;
      if (a.playState !== 'running') a.play();
    });
    const last = anims.current[0]!;
    last.onfinish = () => {
      if (closing.current) finishClose();
    };
  }, [open, mounted, finishClose]);

  // Opening: size to the visible screen, then the grow (from the capsule) and the content's fade.
  useLayoutEffect(() => {
    if (!mounted) return;
    const first = visibleBox();
    setBox(first);
    const layer = layerRef.current;
    const panel = panelRef.current;
    if (!layer || !panel || reducedMotion()) return;
    const from = growFrom?.();
    const body = panel.querySelector<HTMLElement>('[data-sheet-content]');
    const list: Animation[] = [];
    if (from && from.width > 0) {
      const sx = from.width / first.width;
      const sy = from.height / first.height;
      const tx = from.left - first.left;
      const ty = from.top - first.top;
      list.push(
        layer.animate(
          [
            { transform: `translate(${tx}px, ${ty}px) scale(${sx}, ${sy})`, borderRadius: `${CAPSULE_R / sx}px / ${CAPSULE_R / sy}px` },
            { transform: 'none', borderRadius: '0px' },
          ],
          { duration: GROW_MS, easing: GROW_EASE, fill: 'both' },
        ),
      );
    } else {
      list.push(layer.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: 'ease-out', fill: 'both' }));
    }
    if (body) list.push(body.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, delay: from ? 130 : 60, easing: 'ease-out', fill: 'both' }));
    anims.current = list;
    return () => {
      list.forEach((a) => a.cancel());
    };
    // growFrom is read once, when the screen mounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted]);

  // Follow the visual viewport (the keyboard coming and going, iOS panning) while on the page.
  useEffect(() => {
    if (!mounted) return;
    const vv = window.visualViewport;
    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setBox(visibleBox()));
    };
    vv?.addEventListener('resize', update);
    vv?.addEventListener('scroll', update);
    window.addEventListener('resize', update);
    return () => {
      cancelAnimationFrame(raf);
      vv?.removeEventListener('resize', update);
      vv?.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [mounted]);

  // Lock the page behind: note its scroll position, undo any scroll at once, stop touch moves outside the list, and
  // put the position back exactly when the screen has gone.
  useLayoutEffect(() => {
    if (!mounted) return;
    const html = document.documentElement;
    const body = document.body;
    const y = window.scrollY;
    saved.current = { y, path: window.location.pathname };
    const before = { html: html.style.overflow, body: body.style.overflow, overscroll: html.style.overscrollBehavior };
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    html.style.overscrollBehavior = 'none';
    const keep = () => {
      if (Math.abs(window.scrollY - y) > 0.5) window.scrollTo({ top: y, left: 0, behavior: 'instant' });
    };
    let lastY = 0;
    const onStart = (e: TouchEvent) => { lastY = e.touches[0]?.clientY ?? 0; };
    const onMove = (e: TouchEvent) => {
      const t = e.touches[0];
      const dy = t ? t.clientY - lastY : 0;
      if (t) lastY = t.clientY;
      if (e.touches.length > 1) return; // pinch zoom stays possible
      if (!canScroll(e.target as Element, dy) && e.cancelable) e.preventDefault();
    };
    window.addEventListener('scroll', keep, { passive: true });
    document.addEventListener('touchstart', onStart, { passive: true });
    document.addEventListener('touchmove', onMove, { passive: false });
    return () => {
      window.removeEventListener('scroll', keep);
      document.removeEventListener('touchstart', onStart);
      document.removeEventListener('touchmove', onMove);
      html.style.overflow = before.html;
      body.style.overflow = before.body;
      html.style.overscrollBehavior = before.overscroll;
      if (window.location.pathname === saved.current?.path) window.scrollTo({ top: y, left: 0, behavior: 'instant' });
    };
  }, [mounted]);

  // The back gesture closes the screen: one history entry (the same page, the router's own state kept) while open.
  useEffect(() => {
    if (!mounted) return;
    popped.current = false;
    window.history.pushState({ ...(window.history.state ?? {}), __searchSheet: true }, '');
    const onPop = () => {
      popped.current = true;
      if (saved.current && window.location.pathname === saved.current.path) window.scrollTo({ top: saved.current.y, left: 0, behavior: 'instant' });
      onCloseRef.current();
    };
    window.addEventListener('popstate', onPop);
    return () => {
      window.removeEventListener('popstate', onPop);
      const taken = historyTaken?.current;
      if (historyTaken) historyTaken.current = false;
      // Closed with ✕, Escape or a pick: take our entry off again (the page stays where it is).
      if (!popped.current && !taken && window.history.state?.__searchSheet) window.history.back();
    };
  }, [mounted, historyTaken]);

  useEffect(() => {
    if (open && c.focusOnOpen) closeRef.current?.focus({ preventScroll: true });
  }, [open, c.focusOnOpen, c.title]);

  // Escape and the Tab trap only while open (not while closing).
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

  // Until the first measure (same frame), the whole layout viewport.
  const place: React.CSSProperties = box ? { top: box.top, left: box.left, width: box.width, height: box.height } : { top: 0, left: 0, right: 0, bottom: 0 };

  return createPortal(
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label={c.title}
      aria-hidden={open ? undefined : true}
      data-keyboard={box?.keyboard ? '' : undefined}
      style={place}
      className={`${s.sheet} ${open ? '' : s.closing} fixed z-drawer text-[#14110F] [--focus-ring:#14110F] [font-family:var(--font-manrope)] lg:hidden`}
    >
      {/* The white screen itself: grows out of the search capsule. */}
      <div ref={layerRef} aria-hidden className={s.layer} />
      <div data-sheet-content className="relative flex h-full flex-col">
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#E3DDD5] pl-4 pr-2">
          <h2 className="font-[inherit] text-[1.125rem] font-bold text-[#14110F]">{c.title}</h2>
          <button ref={closeRef} type="button" aria-label="Close" onClick={onClose} className="grid h-11 w-11 place-items-center rounded-full">
            <X aria-hidden size={24} />
          </button>
        </div>
        {/* The body scrolls (When, Travellers); the Where list scrolls inside itself, under its fixed typing box. */}
        <div ref={bodyRef} data-sheet-scroll className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain p-2">{c.children}</div>
        <div className={`${s.foot} shrink-0 border-t border-[#E3DDD5] p-3`}>
          <button type="button" onClick={onSubmit} className="h-[3.375rem] w-full rounded-xl bg-[#C4401A] text-[1rem] font-bold text-white transition-colors hover:bg-[#A8361A]">
            {c.footerLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
