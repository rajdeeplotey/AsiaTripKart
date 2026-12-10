'use client';

import Link from 'next/link';
import { ChevronDown, MessageCircle, Phone, X } from 'lucide-react';
import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { navigation } from '@/lib/content';
import { Logo } from '@/components/ui/Logo';
import d from './nav-dropdown.module.css';
import m from './mobile-drawer.module.css';

/** How the menu is leaving: the cross / a tap outside / Escape, a swipe up, or a tapped link. */
type CloseKind = 'cross' | 'swipe' | 'fade';
/** How long each way of closing takes before the menu leaves the page (mobile-drawer.module.css). */
const CLOSE_MS: Record<CloseKind, number> = { cross: 220 + 460, swipe: 460, fade: 150 };
const REDUCED_MS = 150;

/** Reading a touch (one place decides what it means). */
const TAP_PX = 10; // moved less than this: a tap
const PULL_FULL_PX = 220; // the pull at which the cross has turned all the way
const CLOSE_PX = 80; // released after pulling up more than this: closes
const FLICK_PX = 24; // or more than this ...
const FLICK_SPEED = 0.45; // ... at more than this many px per ms
const RUBBER = 0.18; // a pull downward moves the panel this share of the finger's distance

/** Stagger order: the rows, then the two button rows. */
const LAST_STEP = navigation.length + 1;

function reducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/**
 * The phone and tablet menu (below 1024px): a frosted glass panel that drops from the top of the screen, with the page
 * dimmed under it. Design: docs/phone-menu-design/index.html.
 *
 * - Opens with a soft bounce while the rows arrive one after another; closing by the cross, a tap outside or Escape
 *   plays it backwards (rows last-first, then the glass rises). The menu stays on the page until that has finished,
 *   then focus goes back to the menu button. A tapped link does not wait: the page changes at once and the menu fades.
 *   Every movement is a CSS transition on [data-open], so a tap during it simply turns it around.
 * - Swipe up to close. What a touch means is decided in one place (the pointer handlers below):
 *   a tap (under 10px) taps; a sideways drag does nothing; a drag that starts in the list while a category is open or
 *   the list can scroll only scrolls the list (touch-action pan-y, overscroll contained: it can never move the panel);
 *   anything else that goes up pulls the panel, which follows the finger exactly (written straight to the style).
 *   The top bar, the buttons and the handle strip always pull. Released after more than 80px, or more than 24px at over
 *   0.45px/ms, it closes from where it is; otherwise it springs back. The click after a drag is swallowed.
 * - The page behind is locked; Escape closes; Tab stays inside; the first control (the cross) gets focus.
 * - Built ahead, hidden, once the page is idle (below 1024px), so a tap only flips [data-open]: building the whole menu
 *   in the tap cost a mid-range phone a dropped stretch of frames at the start of the opening.
 */
export function MobileDrawer({ open, onClose, returnFocusTo }: { open: boolean; onClose: () => void; returnFocusTo?: React.RefObject<HTMLElement | null> }) {
  const [expanded, setExpanded] = useState<string[]>([]);
  // On the page (hidden while at rest), and on screen (open or closing).
  const [ready, setReady] = useState(open);
  const [active, setActive] = useState(open);
  const [listScrolls, setListScrolls] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const crossIconRef = useRef<SVGSVGElement>(null);
  const closeKind = useRef<CloseKind>('cross');
  const exitTimer = useRef(0);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  if (open && !ready) setReady(true);
  if (open && !active) setActive(true);

  // Build the menu ahead, hidden, when the page is idle (phones and tablets only).
  useEffect(() => {
    if (ready || window.matchMedia('(min-width: 1024px)').matches) return;
    const build = () => setReady(true);
    if (typeof window.requestIdleCallback !== 'function') {
      const t = setTimeout(build, 1500);
      return () => clearTimeout(t);
    }
    const id = window.requestIdleCallback(build, { timeout: 3000 });
    return () => window.cancelIdleCallback(id);
  }, [ready]);

  const close = useCallback((kind: CloseKind) => {
    closeKind.current = kind;
    onCloseRef.current();
  }, []);

  // Open and close by toggling [data-open]; the transitions do the rest, and turn around if the state flips mid-way.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!ready || !root) return;
    if (open) {
      window.clearTimeout(exitTimer.current);
      const wasOpen = root.hasAttribute('data-open');
      void root.offsetHeight; // the closed look is on screen first, so the opening runs from it
      root.setAttribute('data-open', '');
      delete root.dataset.close;
      if (!wasOpen) panelRef.current?.querySelector<HTMLElement>('button')?.focus({ preventScroll: true });
      return;
    }
    if (!root.hasAttribute('data-open')) return;
    const kind = closeKind.current;
    closeKind.current = 'cross';
    root.dataset.close = kind;
    root.removeAttribute('data-open');
    // A focused control inside would keep the keyboard's attention on a leaving menu.
    if (root.contains(document.activeElement) && kind !== 'fade') (document.activeElement as HTMLElement).blur();
    exitTimer.current = window.setTimeout(() => {
      // At rest: hidden again (mobile-drawer.module.css), categories closed, the list back at its top.
      delete root.dataset.close;
      setActive(false);
      setExpanded([]);
      if (listRef.current) listRef.current.scrollTop = 0;
      if (kind !== 'fade') returnFocusTo?.current?.focus({ preventScroll: true });
    }, (reducedMotion() ? REDUCED_MS : CLOSE_MS[kind]) + 40);
  }, [open, ready, returnFocusTo]);

  useEffect(() => () => window.clearTimeout(exitTimer.current), []);

  // The page behind stays still while the menu is on screen.
  useEffect(() => {
    if (!active) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [active]);

  // Escape and the Tab loop, while open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close('cross');
      if (e.key === 'Tab' && panelRef.current) {
        const f = panelRef.current.querySelectorAll<HTMLElement>('a, button');
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, close]);

  // Can the list scroll? (Then a drag inside it only ever scrolls.)
  useEffect(() => {
    const list = listRef.current;
    if (!ready || !list) return;
    const check =() => setListScrolls(list.scrollHeight > list.clientHeight + 1);
    const ro = new ResizeObserver(check);
    ro.observe(list);
    for (const child of list.children) ro.observe(child);
    check();
    return () => ro.disconnect();
  }, [ready]);

  // What a touch means: the one place that decides.
  useEffect(() => {
    const root = rootRef.current;
    const panel = panelRef.current;
    const scrim = scrimRef.current;
    const icon = crossIconRef.current;
    if (!ready || !root || !panel || !scrim || !icon) return;
    type Gesture = { id: number; x: number; y: number; dy: number; mode: '' | 'none' | 'scroll' | 'pull'; inList: boolean; track: { t: number; y: number }[] };
    let g: Gesture | null = null;
    let swallow = false;
    const still = reducedMotion();

    const clearPull = () => {
      root.removeAttribute('data-dragging');
      panel.style.transform = '';
      scrim.style.opacity = '';
      icon.style.transform = '';
    };

    const onDown = (e: PointerEvent) => {
      swallow = false;
      if (!root.hasAttribute('data-open') || e.button > 0 || g) return;
      const t = e.target as Element;
      g = { id: e.pointerId, x: e.clientX, y: e.clientY, dy: 0, mode: '', inList: !!t.closest('[data-menu-list]'), track: [{ t: e.timeStamp, y: e.clientY }] };
    };
    const onMove = (e: PointerEvent) => {
      if (!g || e.pointerId !== g.id) return;
      const dx = e.clientX - g.x;
      const dy = e.clientY - g.y;
      g.dy = dy;
      g.track.push({ t: e.timeStamp, y: e.clientY });
      if (g.track.length > 12) g.track.shift();
      if (!g.mode) {
        if (Math.abs(dx) < TAP_PX && Math.abs(dy) < TAP_PX) return; // still a tap
        swallow = true; // the click that may follow a drag activates nothing
        if (Math.abs(dx) > Math.abs(dy)) g.mode = 'none'; // sideways: nothing
        else if (g.inList && panel.hasAttribute('data-list-scroll')) g.mode = 'scroll'; // the list only scrolls (natively)
        else {
          g.mode = 'pull';
          root.setAttribute('data-dragging', '');
          try {
            panel.setPointerCapture(g.id);
          } catch {}
        }
      }
      if (g.mode !== 'pull' || still) return;
      const up = -dy;
      const move = up > 0 ? up : up * RUBBER;
      const p = clamp01(up / PULL_FULL_PX);
      panel.style.transform = `translate3d(0, ${-move}px, 0)`;
      scrim.style.opacity = String(0.7 * (1 - clamp01(up / panel.offsetHeight)));
      icon.style.transform = `rotate(${-90 * p}deg) scale(${1 - 0.4 * p})`;
    };
    const onEnd = (e: PointerEvent) => {
      if (!g || e.pointerId !== g.id) return;
      const q = g;
      g = null;
      if (q.mode !== 'pull') return;
      const up = -q.dy;
      // Speed over the last 100ms of the movement (a flick), in px per ms, upward positive.
      const last = q.track[q.track.length - 1]!;
      const from = q.track.find((s) => last.t - s.t <= 100) ?? last;
      const speed = last.t > from.t ? (from.y - last.y) / (last.t - from.t) : 0;
      const shut = e.type === 'pointerup' && (up > CLOSE_PX || (up > FLICK_PX && speed > FLICK_SPEED));
      // Clearing the pull and changing the state in the same frame: the transition starts from where the finger left it.
      clearPull();
      if (shut) close('swipe');
    };
    // The click after a drag is swallowed before anything inside can act on it; so is a tap on an item that has not
    // faded in yet (while the panel is still coming down, a quick tap must not follow a link nobody could see).
    const onClick = (e: MouseEvent) => {
      const item = (e.target as Element).closest<HTMLElement>(`.${m.step}`);
      const unseen = !!item && parseFloat(getComputedStyle(item).opacity) < 0.5;
      if (!swallow && !unseen) return;
      swallow = false;
      e.preventDefault();
      e.stopPropagation();
    };

    panel.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onEnd);
    window.addEventListener('pointercancel', onEnd);
    root.addEventListener('click', onClick, true);
    return () => {
      panel.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onEnd);
      window.removeEventListener('pointercancel', onEnd);
      root.removeEventListener('click', onClick, true);
      clearPull();
    };
  }, [ready, close]);

  // Opening or closing a category keeps the tapped row under the finger while the sub-lists change height. Opening one
  // closes the others below it (they cannot move it) and those above it only when the list can scroll back by as much as
  // they shrink; otherwise they stay open, since closing them would pull the tapped row away from the finger.
  const toggle = useCallback((id: string, row: HTMLElement) => {
    const list = listRef.current;
    const before = row.getBoundingClientRect().top;
    setExpanded((cur) => {
      if (cur.includes(id)) return cur.filter((x) => x !== id);
      const above = cur.filter((x) => {
        const sub = document.getElementById(`drawer-${x}`);
        return !!sub && sub.getBoundingClientRect().top < before;
      });
      const shrink = above.reduce((sum, x) => sum + (document.getElementById(`drawer-${x}`)?.offsetHeight ?? 0), 0);
      const keep = list && shrink > list.scrollTop + 0.5 ? above : [];
      return [...keep, id];
    });
    if (!list) return;
    const end = performance.now() + 420;
    const hold = () => {
      const drift = row.getBoundingClientRect().top - before;
      if (Math.abs(drift) > 0.5) list.scrollTop += drift;
      if (performance.now() < end) requestAnimationFrame(hold);
    };
    requestAnimationFrame(hold);
  }, []);

  if (!ready) return null;

  return (
    <div ref={rootRef} className={`${m.root} z-drawer lg:hidden`} role="dialog" aria-modal="true" aria-label="Menu" aria-hidden={open ? undefined : true}>
      <div ref={scrimRef} className={m.scrim} onClick={() => close('cross')} />
      <div ref={panelRef} className={m.panel} data-list-scroll={expanded.length || listScrolls ? '' : undefined}>
        <div data-edge className={`${m.top} h-header-sticky`}>
          <Logo onClick={() => close('fade')} />
          <button type="button" aria-label="Close menu" onClick={() => close('cross')} className={`${m.cross} text-ink-900`}>
            <X ref={crossIconRef} aria-hidden className={`h-6 w-6 ${m.crossIcon}`} />
          </button>
        </div>
        <ul ref={listRef} data-menu-list className={m.list}>
          <MenuItems expanded={expanded} onToggle={toggle} onLink={close} />
        </ul>
        <div data-edge className={m.foot}>
          <Link href="/#plan-my-trip" onClick={() => close('fade')} className={`btn-cta w-full ${m.step}`} style={step(navigation.length)}>
            Talk to an expert
          </Link>
          <div className={`flex gap-3 ${m.step}`} style={step(navigation.length + 1)}>
            <a href="tel:+911800000000" className="btn-outline flex-1 bg-white">
              <Phone aria-hidden className="h-4 w-4" /> Call
            </a>
            <a href="https://wa.me/911800000000" className="btn-outline flex-1 bg-white">
              <MessageCircle aria-hidden className="h-4 w-4" /> WhatsApp
            </a>
          </div>
        </div>
        <div data-edge aria-hidden className={m.handle} />
      </div>
    </div>
  );
}

const step = (i: number) => ({ '--i': i, '--n': LAST_STEP }) as React.CSSProperties;

/** The rows and their sub-lists: re-rendered only when a category opens or closes, not when the menu opens or closes. */
const MenuItems = memo(function MenuItems({ expanded, onToggle, onLink }: { expanded: string[]; onToggle: (id: string, row: HTMLElement) => void; onLink: (kind: CloseKind) => void }) {
  return (
    <>
          {navigation.map((item, i) => {
            const isOpen = expanded.includes(item.id);
            return (
              <li key={item.id} className={m.step} style={step(i)}>
                {item.columns ? (
                  <>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`drawer-${item.id}`}
                      className={`${m.row} text-ink-900`}
                      onClick={(e) => onToggle(item.id, e.currentTarget)}
                    >
                      {item.label}
                      <ChevronDown aria-hidden className={`h-5 w-5 ${d.chevron} ${isOpen ? `${d.chevronOpen} text-primary` : 'text-ink-600'}`} />
                    </button>
                    {/* Always rendered: fades in and grows smoothly (nav-dropdown.module.css), hidden while closed. */}
                    <div id={`drawer-${item.id}`} data-open={isOpen ? '' : undefined} className={d.sub}>
                      <div className={d.subInner}>
                        <div className="space-y-4 pb-4">
                          {item.columns.map((col) => (
                            <div key={col.heading}>
                              <p className="eyebrow mb-1 text-primary-800">{col.heading}</p>
                              <ul className="grid grid-cols-2 gap-x-4">
                                {col.links.map((l) => (
                                  <li key={l.label}>
                                    <Link href={l.href} onClick={() => onLink('fade')} className="flex min-h-11 items-center gap-1.5 text-small text-ink-600">
                                      {l.flag && <span aria-hidden>{l.flag}</span>}
                                      {l.label}
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <Link href={item.href} onClick={() => onLink('fade')} className={`${m.row} text-ink-900`}>
                    {item.label}
                  </Link>
                )}
              </li>
            );
          })}
    </>
  );
});
