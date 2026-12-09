'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Compass, Heart, House, Luggage, User } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { useWishBadge, wishlistStyles as ws } from '@/components/wishlist/WishlistHost';
import { GLIDE_MS, glideBubble, placeBubble, popIcon, useBubbleDrag } from '@/components/ui/glassBubble';
import { useAccountMark } from '@/components/account/account-signal';
import s from './tab-bar.module.css';

// Mirrors the future app's bottom tabs (sitemap §6).
// Account opens the account (the login page while logged out). Trips has no page yet, so it still points at a home
// page anchor.
const TABS = [
  { href: '/', label: 'Home', Icon: House, match: (p: string) => p === '/' },
  { href: '/tour-packages', label: 'Explore', Icon: Compass, match: (p: string) => /^\/(tour-packages|packages|destinations)(\/|$)/.test(p) },
  { href: '/#trips', label: 'Trips', Icon: Luggage, match: () => false },
  { href: '/wishlist', label: 'Wishlist', Icon: Heart, match: (p: string) => p.startsWith('/wishlist') },
  { href: '/account', label: 'Account', Icon: User, match: (p: string) => p === '/account' || p.startsWith('/account/') },
];
const indexFor = (path: string) => TABS.findIndex((t) => t.match(path));

/**
 * The phone and tablet task bar (below 1024px): a floating glass capsule with one glass bubble that slides under the
 * current item (tab-bar.module.css; the movement is shared with the Offers filter, components/ui/glassBubble.ts).
 * - The bubble follows the real page address: the server render and every page opened another way (the browser's
 *   back button) put it on the current item without animation.
 * - A tap glides it to the tapped item (420ms spring with a liquid stretch) and pops that icon; the page opens at once
 *   (the link's own navigation). Trips still opens a home-page anchor, so after the glide the bubble goes on
 *   to the item the address really matches (Home).
 * - Press and slide: the bubble lifts, follows the finger across the bar, the item under it is highlighted, and on
 *   release the nearest item opens; lifted more than 40px above the bar, nothing opens and the bubble goes back.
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
  const settle = useRef<number | undefined>(undefined);
  const [over, setOver] = useState(-1);
  const [keyboard, setKeyboard] = useState(false);
  // No item matches the address (e.g. an offer page): the bubble is not shown.
  const [none, setNone] = useState(real < 0);

  // After a tap or a slide the bubble has gone where the finger chose; once that glide has landed, it goes on to the
  // item the page address really matches (Trips opens a home-page anchor).
  const settleSoon = () => {
    window.clearTimeout(settle.current);
    settle.current = window.setTimeout(() => {
      settle.current = undefined;
      const now = indexFor(window.location.pathname);
      const b = bubble.current;
      if (!b || now === shown.current) return;
      setNone(now < 0);
      if (now >= 0) glideBubble(b, now);
      shown.current = now;
    }, GLIDE_MS + 120);
  };

  const goTo = (i: number) => {
    const b = bubble.current;
    if (b) {
      if (shown.current < 0) {
        setNone(false);
        placeBubble(b, i);
        b.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150 });
      } else if (i !== shown.current) glideBubble(b, i);
    }
    shown.current = i;
    popIcon(icons.current[i]);
    settleSoon();
  };

  const drag = useBubbleDrag({
    count: TABS.length,
    current: shown.current < 0 ? Math.max(0, real) : shown.current,
    row,
    bubble,
    vibrate: true,
    onHover: setOver,
    onPick: (i) => {
      shown.current = i;
      popIcon(icons.current[i]);
      router.push(TABS[i]!.href);
      settleSoon();
    },
  });

  // Opened another way (the back button, a link elsewhere): the bubble moves to the current item at once.
  useLayoutEffect(() => {
    if (settle.current !== undefined) return; // a tap or slide is landing; settleSoon finishes it
    const b = bubble.current;
    if (!b || real === shown.current) return;
    setNone(real < 0);
    if (real >= 0) placeBubble(b, real);
    shown.current = real;
  }, [real]);

  useEffect(() => () => window.clearTimeout(settle.current), []);

  // The welcome loader's initials have landed on Account: its icon fills with a small pop (account-signal.ts).
  useEffect(() => {
    if (!acct.bump) return;
    const svg = icons.current[TABS.length - 1]?.querySelector('svg');
    if (!svg || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    svg.animate([{ transform: 'scale(.6)' }, { transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.3, 1.6, .5, 1)' });
  }, [acct.bump]);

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
      <div
        className={s.capsule}
        onPointerDown={drag.onPointerDown}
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
                    goTo(i);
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
                    ) : label === 'Account' ? (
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
