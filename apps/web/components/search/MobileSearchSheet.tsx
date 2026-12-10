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

/** The button's ride with the on-screen keyboard: about the iOS keyboard's own time, with an ease-out. */
const KB_MS = 250;
const KB_EASE = 'cubic-bezier(0.2, 0.8, 0.2, 1)';
/** Less than this between the visible area and the layout viewport is a browser bar, not a keyboard. */
const KB_MIN = 120;
/** How long a guess made from focus outranks a visual viewport that has not caught up yet (iOS reports the new size
 *  only after the keyboard has finished moving, about 300 to 500ms later). */
const GUESS_MS = 1000;
/** The last keyboard height seen in this visit, per orientation, so the next focus can lift the button at once. */
const lastKeyboard = { portrait: 0, landscape: 0 };

type Content = { title: string; footerLabel: string; focusOnOpen: boolean; children: React.ReactNode };

function reducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** A field that brings up the on-screen keyboard. */
function typingField(el: EventTarget | null): el is HTMLElement {
  if (!(el instanceof HTMLElement)) return false;
  if (el.isContentEditable || el instanceof HTMLTextAreaElement) return true;
  return el instanceof HTMLInputElement && /^(text|search|email|tel|url|number|password)$/.test(el.type);
}

/** The layout viewport's height: what `position: fixed; inset: 0` fills. iOS keeps it when the keyboard opens; a
 *  browser that resizes the page for the keyboard (Android, resizes-content) shrinks it, and then nothing is lifted. */
function layoutHeight() {
  return document.documentElement.clientHeight;
}

function orientation(): keyof typeof lastKeyboard {
  return window.innerWidth > layoutHeight() ? 'landscape' : 'portrait';
}

/** The visual viewport now: its pan offset, and how much of the layout viewport the keyboard covers (0: none). Null
 *  while pinch-zoomed, when its size says nothing about a keyboard. */
function viewportNow() {
  const vv = window.visualViewport;
  if (!vv) return { top: 0, left: 0, keyboard: 0 };
  if (vv.scale > 1.01) return null;
  const cover = layoutHeight() - vv.height;
  return { top: vv.offsetTop, left: vv.offsetLeft, keyboard: cover > KB_MIN ? Math.round(cover) : 0 };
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
 * - Its white layer always covers the whole screen (the large viewport, behind the keyboard too), and the list always
 *   runs to the bottom of the screen with all its rows; with the keyboard up its lower part is simply behind the
 *   keyboard (bottom padding keeps the last row scrollable above the keyboard and the button). So when the keyboard
 *   leaves, nothing has to grow, arrive or fade in, and the page behind is never seen.
 * - Only the button moves: a transform lifts it onto the keyboard. It starts moving the moment focus says the keyboard
 *   is coming or going (focusin / focusout of a typing field), because iOS tells the page the new visual viewport only
 *   after the keyboard has finished moving; the visual viewport's resize and scroll events then correct where it ends,
 *   eased. Written straight to the elements, no React render per event. The title, ✕ and typing box follow the visual
 *   viewport's offset, so they stay at the top while iOS pans.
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
  const contentRef = useRef<HTMLDivElement>(null);
  const footRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [mounted, setMounted] = useState(open);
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

  // Opening: the grow (from the capsule) and the content's fade.
  useLayoutEffect(() => {
    if (!mounted) return;
    const layer = layerRef.current;
    const panel = panelRef.current;
    if (!layer || !panel || reducedMotion()) return;
    const from = growFrom?.();
    const body = panel.querySelector<HTMLElement>('[data-sheet-content]');
    const list: Animation[] = [];
    const to = layer.getBoundingClientRect();
    if (from && from.width > 0 && to.width > 0) {
      const sx = from.width / to.width;
      const sy = from.height / to.height;
      const tx = from.left - to.left;
      const ty = from.top - to.top;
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

  // Follow the keyboard: only the button moves (a transform), and the top follows iOS's pan. Focus starts the button's
  // move at once; the visual viewport's late events correct where it ends. No React state: written to the elements.
  useLayoutEffect(() => {
    if (!mounted) return;
    const panel = panelRef.current;
    const content = contentRef.current;
    const foot = footRef.current;
    if (!panel || !content || !foot) return;
    let lift = -1; // the button's lift above the screen's foot (the keyboard's height); -1 until first placed
    let pad = -1;
    let guess: { up: boolean; until: number } | null = null;
    let raf = 0;
    let shrink = 0;
    let recheck = 0;

    // The list's bottom padding: the button plus the keyboard. Grows at once; shrinks once the button has moved, and
    // only if no row in view would move (a list scrolled to its very end keeps the space until the next change).
    const setPad = (next: number) => {
      clearTimeout(shrink);
      if (next >= pad) {
        pad = next;
        panel.style.setProperty('--sheet-pad', `${next}px`);
        return;
      }
      shrink = window.setTimeout(() => {
        const cut = pad - next;
        const areas = [...panel.querySelectorAll<HTMLElement>('[data-sheet-scroll]')];
        if (areas.some((a) => a.scrollHeight > a.clientHeight + 1 && a.scrollTop + a.clientHeight > a.scrollHeight - cut - 1)) return;
        pad = next;
        panel.style.setProperty('--sheet-pad', `${next}px`);
      }, KB_MS + 20);
    };

    const setLift = (next: number, eased: boolean) => {
      if (next === lift) return;
      const first = lift < 0;
      lift = next;
      foot.style.transition = eased && !first && !reducedMotion() ? `transform ${KB_MS}ms ${KB_EASE}` : 'none';
      // On the keyboard the home-bar space under the button goes too: it sits right on the keyboard.
      foot.style.transform = next > 0 ? `translate3d(0, calc(${-next}px - env(safe-area-inset-bottom)), 0)` : 'translate3d(0, 0, 0)';
      setPad(foot.offsetHeight + next);
    };

    const setTop = (top: number, left: number) => {
      content.style.transform = top || left ? `translate3d(${left}px, ${top}px, 0)` : '';
    };

    // The truth, from the visual viewport. A guess made from focus wins while the viewport has not caught up with it.
    const measure = () => {
      raf = 0;
      const vv = viewportNow();
      if (!vv) return;
      setTop(vv.top, vv.left);
      if (vv.keyboard) lastKeyboard[orientation()] = vv.keyboard;
      if (guess && performance.now() < guess.until && guess.up !== vv.keyboard > 0) return;
      guess = null;
      setLift(vv.keyboard, true);
    };
    const onViewport = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    const settleLater = () => {
      clearTimeout(recheck);
      recheck = window.setTimeout(measure, GUESS_MS + 20);
    };

    const goUp = () => {
      const known = lastKeyboard[orientation()];
      if (!known) return; // the first time in this visit: follow the visual viewport as it reports
      guess = { up: true, until: performance.now() + GUESS_MS };
      setLift(known, true);
      settleLater();
    };
    const goDown = () => {
      if (lift <= 0 && !guess?.up) return;
      guess = { up: false, until: performance.now() + GUESS_MS };
      setLift(0, true);
      settleLater();
    };

    const onFocusIn = (e: FocusEvent) => {
      if (typingField(e.target)) goUp();
      else goDown(); // focus went to a button or the screen itself: the keyboard is leaving
    };
    const onFocusOut = (e: FocusEvent) => {
      if (!typingField(e.target) || typingField(e.relatedTarget)) return; // one field to another: the keyboard stays
      goDown();
    };

    // The first place, before the first paint. The typing box may have focus already (it takes it as the screen mounts).
    const now = viewportNow();
    if (now) setTop(now.top, now.left);
    setLift(now?.keyboard ?? 0, false);
    if (typingField(document.activeElement) && panel.contains(document.activeElement) && !now?.keyboard) goUp();

    const vv = window.visualViewport;
    vv?.addEventListener('resize', onViewport);
    vv?.addEventListener('scroll', onViewport);
    window.addEventListener('resize', onViewport);
    panel.addEventListener('focusin', onFocusIn);
    panel.addEventListener('focusout', onFocusOut);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(shrink);
      clearTimeout(recheck);
      vv?.removeEventListener('resize', onViewport);
      vv?.removeEventListener('scroll', onViewport);
      window.removeEventListener('resize', onViewport);
      panel.removeEventListener('focusin', onFocusIn);
      panel.removeEventListener('focusout', onFocusOut);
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

  return createPortal(
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label={c.title}
      aria-hidden={open ? undefined : true}
      className={`${s.sheet} ${open ? '' : s.closing} fixed z-drawer text-[#14110F] [--focus-ring:#14110F] [font-family:var(--font-manrope)] lg:hidden`}
    >
      {/* The white screen itself: grows out of the search capsule. */}
      <div ref={layerRef} aria-hidden className={s.layer} />
      <div ref={contentRef} data-sheet-content className="relative flex h-full flex-col">
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#E3DDD5] pl-4 pr-2">
          <h2 className="font-[inherit] text-[1.125rem] font-bold text-[#14110F]">{c.title}</h2>
          <button ref={closeRef} type="button" aria-label="Close" onClick={onClose} className="grid h-11 w-11 place-items-center rounded-full">
            <X aria-hidden size={24} />
          </button>
        </div>
        {/* The body scrolls (When, Travellers); the Where list scrolls inside itself, under its fixed typing box. Both
            run to the bottom of the screen, under the button and the keyboard (their bottom padding: --sheet-pad). */}
        <div ref={bodyRef} data-sheet-scroll className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain p-2">{c.children}</div>
        <div ref={footRef} className={`${s.foot} border-t border-[#E3DDD5] p-3`}>
          <button type="button" onClick={onSubmit} className="h-[3.375rem] w-full rounded-xl bg-[#C4401A] text-[1rem] font-bold text-white transition-colors hover:bg-[#A8361A]">
            {c.footerLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
