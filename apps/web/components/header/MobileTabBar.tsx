'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Compass, Heart, House, Luggage, User } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { useWishBadge, wishlistStyles as ws } from '@/components/wishlist/WishlistHost';
import { glideBubble, placeBubble, popIcon, reducedMotion, useBubbleDrag } from '@/components/ui/glassBubble';
import { useAccountMark } from '@/components/account/account-signal';
import s from './tab-bar.module.css';

// Mirrors the future app's bottom tabs (sitemap §6).
// Trips opens the Trips page (/trips); Account opens /account (the login page when signed out). `personal`: the page
// is made for each customer, so only its public frame and loading view are ever fetched ahead (never its data).
const TABS = [
  { href: '/', label: 'Home', Icon: House, match: (p: string) => p === '/', personal: false },
  { href: '/tour-packages', label: 'Explore', Icon: Compass, match: (p: string) => /^\/(tour-packages|packages|destinations)(\/|$)/.test(p), personal: false },
  { href: '/trips', label: 'Trips', Icon: Luggage, match: (p: string) => /^\/trips(\/|$)/.test(p), personal: true },
  { href: '/wishlist', label: 'Wishlist', Icon: Heart, match: (p: string) => p.startsWith('/wishlist'), personal: false },
  { href: '/account', label: 'Account', Icon: User, match: (p: string) => /^\/account(\/|$)/.test(p), personal: true },
];
const indexFor = (path: string) => TABS.findIndex((t) => t.match(path));

/** A tap whose page has not arrived after this long has failed (a lost connection): the bubble goes back. */
const GIVE_UP_MS = 15_000;
const NOTE_MS = 4_000;
const NOTE = 'Could not open the page. Check your connection.';

// Where each page was scrolled to, this visit (page address → px), so a page opened again from the bar comes back at
// the same place. Kept in memory only: nothing is stored.
const scrolled = new Map<string, number>();
const here = () => window.location.pathname + window.location.search;

/** Old Safari has no requestIdleCallback. */
const whenIdle = (fn: () => void) => {
  if ('requestIdleCallback' in window) {
    const id = window.requestIdleCallback(fn, { timeout: 3000 });
    return () => window.cancelIdleCallback(id);
  }
  const t = setTimeout(fn, 1200);
  return () => clearTimeout(t);
};

/**
 * The phone and tablet task bar (below 1024px): a floating glass capsule with one glass bubble that slides under the
 * current item (tab-bar.module.css; the movement is shared with the Offers filter, components/ui/glassBubble.ts).
 * - The bubble follows the real page address: the server render and every page opened another way (a link, the
 *   browser's back button) put it on the current item without animation.
 * - A tap glides it to the tapped item (420ms spring with a liquid stretch), pops that icon and opens the page. The
 *   bubble then STAYS on that item while the page opens, however long it takes. It moves again only when another item
 *   is tapped, when the address arrives and matches another item (a redirect, the back button), or when the page
 *   could not be opened: then it goes back to the item of the page still on screen and a short note says so. When
 *   items are tapped quickly one after another, the last one wins: an earlier page that arrives late never moves it.
 * - A tap on the item of the page already on screen does not open it again (the home hero does not restart): the
 *   page scrolls back to the top.
 * - The other items' pages are made ready while the bar is idle, and again when a finger touches the bar; for Trips
 *   and Account only the public frame and loading view (never the customer's data). A page opened again from the bar
 *   comes back where it was scrolled to.
 * - Account's person icon is an outline until a login completes, then filled while on Account (account-signal.ts).
 * - Press and slide: the bubble lifts, follows the finger across the bar, the item under it is highlighted, and on
 *   release the nearest item opens; lifted more than 40px above the bar, nothing opens and the bubble goes back.
 *   A press that moves at most 10px (or 8px after 300ms) is a tap, never a slide; on touch it opens on release.
 * - Hidden while the on-screen keyboard is open (a text field has focus, or the visible area is much shorter than
 *   the window), so it never covers a field or floats mid-screen.
 */
export function MobileTabBar() {
  const path = usePathname();
  const router = useRouter();
  const wish = useWishBadge();
  const acct = useAccountMark();
  const real = indexFor(path);
  const row = useRef<HTMLUListElement>(null);
  const bubble = useRef<HTMLSpanElement>(null);
  const icons = useRef<(HTMLSpanElement | null)[]>([]);
  const shown = useRef(real);
  // The item tapped whose page has not arrived yet, and the items tapped before it in the same burst. `back`: it is
  // the page that was still on screen when tapped (another item's page was opening), so its address may not change.
  const pending = useRef<{ i: number; earlier: Set<number>; back: boolean } | null>(null);
  const reopen = useRef<number | undefined>(undefined);
  const giveUp = useRef<number | undefined>(undefined);
  const restoreStop = useRef<(() => void) | null>(null);
  const [over, setOver] = useState(-1);
  const [keyboard, setKeyboard] = useState(false);
  const [note, setNote] = useState(false);
  const noteTimer = useRef<number | undefined>(undefined);
  // No item matches the address (e.g. an offer page): the bubble is not shown.
  const [none, setNone] = useState(real < 0);
  const ACCOUNT = TABS.length - 1;

  // The welcome loader's initials have landed on Account: its icon fills with a small pop (account-signal.ts).
  useEffect(() => {
    if (!acct.bump) return;
    const svg = icons.current[ACCOUNT]?.querySelector('svg');
    if (!svg || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    svg.animate([{ transform: 'scale(.6)' }, { transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.3, 1.6, .5, 1)' });
  }, [acct.bump, ACCOUNT]);

  /** Put the bubble on item i (or hide it for -1); glide when asked and it is showing. */
  const moveTo = (i: number, glide: boolean) => {
    const b = bubble.current;
    if (b && i !== shown.current) {
      if (i < 0) setNone(true);
      else if (shown.current < 0) {
        setNone(false);
        placeBubble(b, i);
        if (glide) b.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150 });
      } else if (glide) glideBubble(b, i);
      else placeBubble(b, i);
    }
    shown.current = i;
  };

  const showNote = () => {
    setNote(true);
    window.clearTimeout(noteTimer.current);
    noteTimer.current = window.setTimeout(() => setNote(false), NOTE_MS);
  };

  /** The page could not be opened: back to the item of the page still on screen, with the note. */
  const failed = () => {
    window.clearTimeout(giveUp.current);
    window.clearTimeout(reopen.current);
    pending.current = null;
    moveTo(indexFor(window.location.pathname), true);
    showNote();
  };

  const prefetch = (i: number) => {
    const t = TABS[i]!;
    // 'auto' fetches a page made per customer only down to its loading view; other pages are fetched whole.
    router.prefetch(t.href, t.personal ? { kind: 'auto' as never } : undefined);
  };

  /**
   * Item i was tapped (or a slide ended on it). Returns false when nothing is to be opened: it is the page on screen
   * (scrolled back to the top) or there is no connection (the note).
   */
  const choose = (i: number): boolean => {
    const href = TABS[i]!.href;
    popIcon(icons.current[i]);
    if (!pending.current && here() === href) {
      moveTo(i, true);
      window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' });
      return false;
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      failed();
      return false;
    }
    restoreStop.current?.();
    setNote(false);
    const earlier = new Set(pending.current ? [...pending.current.earlier, pending.current.i] : []);
    earlier.delete(i);
    // Waiting for an address change only makes sense when the path changes (not for Explore with filters → Explore),
    // or when another item's page is still opening: tapping back to the page on screen must win over it.
    const back = window.location.pathname === href;
    window.clearTimeout(reopen.current);
    pending.current = back && !earlier.size ? null : { i, earlier, back };
    moveTo(i, true);
    window.clearTimeout(giveUp.current);
    if (pending.current) giveUp.current = window.setTimeout(giveUpNow, GIVE_UP_MS);
    return true;
  };

  /** Nothing arrived in time: a failure, unless the tapped page is the one on screen (the earlier page never came). */
  const giveUpNow = () => {
    const p = pending.current;
    if (p?.back && window.location.pathname === TABS[p.i]!.href) pending.current = null;
    else failed();
  };

  const open = (i: number) => {
    if (choose(i)) router.push(TABS[i]!.href);
  };

  const drag = useBubbleDrag({
    count: TABS.length,
    current: shown.current < 0 ? Math.max(0, real) : shown.current,
    row,
    bubble,
    vibrate: true,
    onHover: setOver,
    tapSlop: { px: 10, ms: 300 },
    onTap: open,
    onPick: (i) => {
      // The slide has already glided the bubble to i.
      shown.current = i;
      open(i);
    },
  });

  // The address changed (a tapped page arrived, or a page opened another way).
  useLayoutEffect(() => {
    const p = pending.current;
    if (p) {
      // An earlier tap of this burst arriving late: the last tap still wins.
      if (real >= 0 && p.earlier.has(real)) {
        // The tapped page was the one on screen: the router may count it as already there and let the earlier page
        // stay. If it has not come back shortly, open it again in place of the earlier page's history entry.
        if (p.back) {
          window.clearTimeout(reopen.current);
          reopen.current = window.setTimeout(() => {
            if (pending.current === p && window.location.pathname !== TABS[p.i]!.href) router.replace(TABS[p.i]!.href);
          }, 200);
        }
        return;
      }
      window.clearTimeout(giveUp.current);
      window.clearTimeout(reopen.current);
      pending.current = null;
      if (real === p.i) {
        restoreScroll(TABS[real]!.href);
        return;
      }
    }
    setNone(real < 0);
    moveTo(real, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);

  /** A page opened again from the bar comes back where it was scrolled to (once its content is there). */
  const restoreScroll = (href: string) => {
    const y = scrolled.get(href);
    if (here() !== href || !y) return;
    const t0 = performance.now();
    let raf = 0;
    const stop = () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('touchstart', stop);
      window.removeEventListener('wheel', stop);
      restoreStop.current = null;
    };
    const step = () => {
      const main = document.querySelector('main');
      const ready = !main?.querySelector('[data-skeleton]') && document.documentElement.scrollHeight - window.innerHeight >= y;
      if (ready) {
        window.scrollTo({ top: y, behavior: 'instant' });
        // Next.js may still scroll the new page to its top in this frame: once more on the next one.
        raf = requestAnimationFrame(() => {
          if (Math.abs(window.scrollY - y) > 2) window.scrollTo({ top: y, behavior: 'instant' });
          stop();
        });
        return;
      }
      if (performance.now() - t0 < 4000) raf = requestAnimationFrame(step);
      else stop();
    };
    restoreStop.current = stop;
    window.addEventListener('touchstart', stop, { passive: true });
    window.addEventListener('wheel', stop, { passive: true });
    raf = requestAnimationFrame(step);
  };

  // Where this page is scrolled to (for restoreScroll). Read on scroll, against the address of the moment.
  useEffect(() => {
    let raf = 0;
    const read = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => scrolled.set(here(), window.scrollY));
    };
    window.addEventListener('scroll', read, { passive: true });
    return () => {
      window.removeEventListener('scroll', read);
      cancelAnimationFrame(raf);
    };
  }, []);

  // The other items' pages are made ready when the browser is idle (again after every page change; pages already
  // ready are not fetched twice).
  useEffect(() => whenIdle(() => TABS.forEach((t, i) => i !== real && prefetch(i))), [path]); // eslint-disable-line react-hooks/exhaustive-deps

  // A lost connection while a page is opening: it will not arrive. The back or forward button: the visitor has gone
  // elsewhere, so the bubble follows the address again.
  useEffect(() => {
    const offline = () => pending.current && failed();
    const history = () => {
      window.clearTimeout(giveUp.current);
      window.clearTimeout(reopen.current);
      pending.current = null;
    };
    window.addEventListener('offline', offline);
    window.addEventListener('popstate', history);
    return () => {
      window.removeEventListener('offline', offline);
      window.removeEventListener('popstate', history);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => {
    window.clearTimeout(giveUp.current);
    window.clearTimeout(reopen.current);
    window.clearTimeout(noteTimer.current);
    restoreStop.current?.();
  }, []);

  // The on-screen keyboard: a text field has focus, or the visible area is much shorter than the window.
  useEffect(() => {
    const typing = (el: Element | null) =>
      !!el && (el instanceof HTMLTextAreaElement || (el as HTMLElement).isContentEditable ||
        (el instanceof HTMLInputElement && !['checkbox', 'radio', 'range', 'color', 'file', 'submit', 'button', 'reset', 'image'].includes(el.type)));
    const vv = window.visualViewport;
    const read = () => setKeyboard(typing(document.activeElement) || (!!vv && vv.height < window.innerHeight * 0.75));
    const later = () => requestAnimationFrame(read);
    document.addEventListener('focusin', read);
    document.addEventListener('focusout', later);
    vv?.addEventListener('resize', read);
    return () => {
      document.removeEventListener('focusin', read);
      document.removeEventListener('focusout', later);
      vv?.removeEventListener('resize', read);
    };
  }, []);

  return (
    <nav aria-label="Main" data-tabbar data-hidden={keyboard || undefined} className={s.bar}>
      <p role="status" className={s.note} data-show={note || undefined}>{note ? NOTE : ''}</p>
      <div
        className={s.capsule}
        onPointerDown={(e) => {
          drag.onPointerDown(e);
          // A finger on the bar: make the item under it ready now, in case it was not yet.
          const li = (e.target as Element).closest('li');
          const i = li ? [...(row.current?.children ?? [])].indexOf(li) : -1;
          if (i >= 0 && i !== real) prefetch(i);
        }}
        onPointerMove={drag.onPointerMove}
        onPointerUp={drag.onPointerUp}
        onPointerCancel={drag.onPointerCancel}
        onContextMenu={(e) => e.preventDefault()}
      >
        {/* The one glass bubble; its place comes from the address in the server render too (--i), so nothing jumps. */}
        <span ref={bubble} aria-hidden className={s.bubble} data-none={none || undefined} style={{ '--i': Math.max(0, real) } as CSSProperties} />
        <ul ref={row} className={s.items}>
          {TABS.map(({ href, label, Icon, match }, i) => {
            const active = match(path);
            const isWish = label === 'Wishlist';
            return (
              <li key={label} data-over={over === i || undefined}>
                <Link
                  href={href}
                  // Made ready by the bar itself (when idle, and on touch), never while the page is still loading.
                  prefetch={false}
                  draggable={false}
                  aria-current={active ? 'page' : undefined}
                  aria-label={isWish && wish.count ? `Wishlist, ${wish.count} saved` : undefined}
                  data-active={active || undefined}
                  className={s.item}
                  onClick={(e) => {
                    if (drag.swallowClick.current) {
                      e.preventDefault();
                      drag.swallowClick.current = false;
                      return;
                    }
                    // Mouse and keyboard: the link opens the page itself.
                    if (!choose(i)) e.preventDefault();
                  }}
                >
                  <span
                    ref={(el) => {
                      icons.current[i] = el;
                    }}
                    className={s.icon}
                  >
                    {isWish ? (
                      // Fly-to target for saved trips; bounces and updates the badge when a thumbnail lands.
                      <span key={wish.bump} data-wishlist-target="tab" className={`${ws.target} ${wish.bump ? ws.bounce : ''}`}>
                        <Icon aria-hidden fill={active ? 'currentColor' : 'none'} />
                        {wish.text && <span aria-hidden className={ws.badge}>{wish.text}</span>}
                      </span>
                    ) : i === ACCOUNT ? (
                      // Outline until a login completes; filled while on Account after that (account-signal.ts).
                      <Icon aria-hidden fill={(acct.signedIn && active) || acct.flash ? 'currentColor' : 'none'} />
                    ) : (
                      <Icon aria-hidden />
                    )}
                  </span>
                  <span className={s.label}>{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
