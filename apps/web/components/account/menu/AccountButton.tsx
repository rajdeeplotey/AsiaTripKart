'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronDown, Heart, LogOut, MessageCircle, User } from 'lucide-react';
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { WHATSAPP_HREF } from '@/lib/content';
import { useWishlist } from '@/lib/wishlist';
import { isFullHeroPath } from '@/data/destinations/hero-layout';
import { resetAccountMark } from '@/components/account/account-signal';
import { firstNameOf, initialsOf } from '@/components/account/names';
import { signOutSession, useSession } from '@/components/account/session';
import { HeroColour } from '@/components/account/home/HeroColour';
import { getUi, giveFoldShape, isWindowPath, setGrowFrom, setUi, shapeOf, useUi } from '@/components/account/window/account-ui';
import { sectionHref, tint, type SectionKey, type Tint } from '@/components/account/window/sections';
import glass from '@/components/glass/glass.module.css';
import m from './menu.module.css';

/**
 * The header's account place on desktop (Part 6), beside the wishlist heart.
 * - Not known yet (the page is loading): an invisible "Log in" holds the place, so nothing jumps and a signed-in
 *   customer never sees "Log in" first.
 * - Signed out: a small "Log in" link to the login page, which returns to this page afterwards.
 * - Signed in: a pill with the initials (amber, 34px), the first name and a small arrow. It opens the glass account
 *   menu; on the account window it folds the window back into the menu and returns to the page the customer came from.
 * Also keeps the soft hero colours behind the account window (one copy for every section, so they never restart).
 */
export function AccountButton({ transparent, ring }: { transparent: boolean; ring: string }) {
  const sess = useSession();
  const ui = useUi();
  const path = usePathname();
  const router = useRouter();
  const device = useWishlist();
  const pill = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const keepOpen = useRef(false);
  const menuId = useId();
  const [place, setPlace] = useState<{ top: number; right: number } | null>(null);
  const [bdTop, setBdTop] = useState(0);
  const [mounted, setMounted] = useState(false);
  const [still, setStill] = useState(false); // the menu came back from the window: it appears in place, no pop
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (ui.menu === 'closed') setStill(false);
  }, [ui.menu]);

  const signedIn = sess.status === 'in';
  const preview = signedIn && sess.preview;
  const landing = signedIn && sess.landing;

  /** The header's bottom edge, and the right edge of its content (the menu lines up with both). */
  const measure = useCallback((headerBottom?: number) => {
    const b = pill.current;
    const box = b?.closest('.container-av');
    const header = b?.closest('header');
    if (!b || !box || !header) return null;
    const r = box.getBoundingClientRect();
    const right = document.documentElement.clientWidth - (r.right - parseFloat(getComputedStyle(box).paddingRight));
    // The header's main row (the utility bar above it may be hidden).
    const bottom = headerBottom ?? header.getBoundingClientRect().bottom;
    return { top: Math.round(bottom + 10), right: Math.round(right) };
  }, []);

  /** The header's height on a page just after arriving there at the top (with the utility bar over a full photo). */
  const headerBottomOn = (p: string) => {
    const css = getComputedStyle(document.documentElement);
    const h = parseFloat(css.getPropertyValue('--header-h')) || 68;
    const u = parseFloat(css.getPropertyValue('--header-utility-h')) || 30;
    return p === '/' || isFullHeroPath(p) ? h + u : h;
  };

  // Close on a click outside, keep its place as the header changes on scroll.
  useEffect(() => {
    if (ui.menu !== 'open') return;
    const down = (e: PointerEvent) => {
      const t = e.target as Node;
      if (panel.current?.contains(t) || pill.current?.contains(t)) return;
      setUi({ menu: 'closed' });
    };
    let raf = 0;
    const follow = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const p = measure();
        if (p) setPlace(p);
      });
    };
    // Escape closes it wherever the focus is (inside the menu, or still on the button), back on the button.
    const esc = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      setUi({ menu: 'closed' });
      pill.current?.focus();
    };
    document.addEventListener('pointerdown', down);
    document.addEventListener('keydown', esc);
    window.addEventListener('scroll', follow, { passive: true });
    window.addEventListener('resize', follow);
    return () => {
      document.removeEventListener('pointerdown', down);
      document.removeEventListener('keydown', esc);
      window.removeEventListener('scroll', follow);
      window.removeEventListener('resize', follow);
      cancelAnimationFrame(raf);
    };
  }, [ui.menu, measure]);

  // A new page: the menu closes (unless the window just folded back into it), and the colours leave if no window is
  // on the new page.
  const lastPath = useRef(path);
  useLayoutEffect(() => {
    if (lastPath.current === path) return;
    lastPath.current = path;
    // (After a fold the menu keeps the place worked out for this page: the header may still be changing size.)
    if (keepOpen.current) keepOpen.current = false;
    else if (getUi().menu === 'open') setUi({ menu: 'closed' });
    if (!isWindowPath(path) && getUi().backdrop === 'on') {
      setBdTop(pill.current?.closest('header')?.getBoundingClientRect().bottom ?? 0);
      setUi({ backdrop: 'leaving' });
    }
  }, [path, measure]);

  // The window is on the page: the colours sit behind it, from the top.
  useEffect(() => {
    if (ui.windowOpen) {
      setBdTop(0);
      setUi({ backdrop: 'on' });
    }
  }, [ui.windowOpen]);

  // Signed out (or a preview ended): nothing of the account stays open.
  useEffect(() => {
    if (!signedIn) setUi({ menu: 'closed' });
  }, [signedIn]);

  // The menu drawn invisibly where it will be after the fold: the window folds onto it.
  useLayoutEffect(() => {
    if (ui.menu === 'measure' && panel.current) giveFoldShape(shapeOf(panel.current));
  }, [ui.menu, place]);

  // Focus: into the menu when it opens.
  useEffect(() => {
    if (ui.menu === 'open' && !keepOpen.current) panel.current?.querySelector<HTMLElement>('a, button')?.focus({ preventScroll: true });
  }, [ui.menu]);

  // The pill pops in as the loader's initials land on it.
  const wasLanding = useRef(landing);
  useEffect(() => {
    if (wasLanding.current && !landing && pill.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      pill.current.animate(
        [
          { transform: 'scale(.6)', opacity: 0 },
          { transform: 'scale(1.06)', opacity: 1, offset: 0.6 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 450, easing: 'cubic-bezier(.3, .1, .2, 1)' },
      );
    wasLanding.current = landing;
  }, [landing]);

  const close = (focusPill = true) => {
    setUi({ menu: 'closed' });
    if (focusPill) pill.current?.focus();
  };

  const onPill = () => {
    if (ui.menu === 'measure' || ui.menu === 'fading') return;
    if (ui.windowOpen) {
      // Fold the window back into the menu, then return to where the customer came from.
      const to = getUi().from ?? '/';
      window.scrollTo({ top: 0, behavior: 'instant' });
      const p = measure(headerBottomOn(to));
      if (p) setPlace(p);
      keepOpen.current = true;
      setStill(true);
      setUi({ menu: 'measure' });
      return;
    }
    if (ui.menu === 'open') return close(false);
    const p = measure();
    if (p) setPlace(p);
    router.prefetch(sectionHref('overview', preview));
    setUi({ menu: 'open' });
  };

  const go = (key: SectionKey, e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return; // a new tab: the browser's own
    e.preventDefault();
    if (panel.current) setGrowFrom(shapeOf(panel.current));
    setBdTop(pill.current?.closest('header')?.getBoundingClientRect().bottom ?? 0);
    setUi({ from: isWindowPath(path) ? getUi().from : path, backdrop: 'on' });
    router.push(sectionHref(key, preview));
  };

  const logOut = async () => {
    setUi({ menu: 'closed' });
    if (!preview) await fetch('/api/account/logout', { method: 'POST' }).catch(() => {});
    signOutSession();
    resetAccountMark();
    if (path.startsWith('/account')) router.replace('/account');
    router.refresh();
  };

  // Arrow keys move through the menu; Escape and Tab out of either end close it, back on the pill.
  const onMenuKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const items = [...(panel.current?.querySelectorAll<HTMLElement>('a, button') ?? [])];
    const i = items.indexOf(document.activeElement as HTMLElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus();
    } else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      items[e.key === 'Home' ? 0 : items.length - 1]?.focus();
    } else if (e.key === 'Tab' && ((!e.shiftKey && i === items.length - 1) || (e.shiftKey && i === 0))) {
      e.preventDefault();
      close();
    }
  };

  const loginLink = `flex h-10 items-center whitespace-nowrap px-1.5 text-[14.5px] font-semibold underline-offset-4 hover:underline ${transparent ? 'text-white' : 'text-[#14110F]'} ${ring}`;

  const slot = (child: ReactNode) => <span className={m.slot}>{child}</span>;

  if (!signedIn) {
    // Loaded, with the "signed in" hint, the server's answer on its way: a pill-sized empty place.
    if (sess.status === 'unknown' && mounted) return slot(<span aria-hidden className={m.wait} />);
    // Being drawn on the server (nothing known yet), or on the account pages themselves (the login is the page): the
    // place of "Log in" is held, invisibly.
    const words = (
      <>
        <span className={m.loginWord}>Log in</span>
        <span className={m.loginRound} aria-hidden>
          <User />
        </span>
      </>
    );
    if (sess.status === 'unknown' || path.startsWith('/account'))
      return slot(
        <span aria-hidden className={`${loginLink} ${m.login} invisible`}>
          {words}
        </span>,
      );
    return slot(
      <Link href={`/account?next=${encodeURIComponent(path)}`} className={`${loginLink} ${m.login}`} data-light={transparent || undefined}>
        {words}
      </Link>,
    );
  }

  const a = sess.account;
  const name = a.fullName?.trim() ?? '';
  const first = firstNameOf(name);
  const initials = a.initials || initialsOf(name);
  const saved = a.counts.savedTrips ?? device.count;
  const expanded = ui.menu === 'open' || ui.windowOpen;

  return (
    <>
      <span className={m.slot}>
        <button
          ref={pill}
          type="button"
          className={`${m.pill} ${ring}`}
          data-light={transparent || undefined}
          data-on={expanded || undefined}
          aria-expanded={ui.menu === 'open' || ui.windowOpen}
          aria-controls={ui.menu === 'open' ? menuId : undefined}
          aria-label={ui.windowOpen ? 'Close my account' : `My account${first ? `, ${first}` : ''}`}
          onClick={onPill}
          style={landing ? { visibility: 'hidden' } : undefined}
        >
          <span className={m.face} data-account-face>
            {initials || <User aria-hidden />}
          </span>
          <span className={m.first}>{first || 'Account'}</span>
          <ChevronDown aria-hidden className={m.arrow} />
        </button>
      </span>

      {mounted &&
        ui.backdrop !== 'off' &&
        createPortal(
          <div
            className={m.backdrop}
            data-state={ui.backdrop}
            style={{ top: bdTop }}
            onAnimationEnd={(e) => e.target === e.currentTarget && ui.backdrop === 'leaving' && setUi({ backdrop: 'off' })}
          >
            <HeroColour desk className={m.bdInner} />
          </div>,
          document.body,
        )}

      {mounted &&
        place &&
        (ui.menu === 'open' || ui.menu === 'measure' || ui.menu === 'fading') &&
        createPortal(
          <div
            ref={panel}
            id={menuId}
            className={`${m.menu} ${glass.card}`}
            data-state={ui.menu}
            data-still={still || undefined}
            style={{ top: place.top, right: place.right }}
            onKeyDown={onMenuKey}
            onAnimationEnd={(e) => e.target === e.currentTarget && ui.menu === 'fading' && setUi({ menu: 'closed' })}
          >
            <nav aria-label="My account">
              <div className={m.who} data-part="who">
                <span className={m.whoFace} aria-hidden>
                  {initials || <User />}
                </span>
                <span>
                  <b>{name || 'Your account'}</b>
                  <small>{a.email || (preview ? 'Preview: not a real account' : '')}</small>
                </span>
              </div>
              <hr className={m.hr} />
              <MenuRow part="overview" k="n" icon={<User />} label="My account" href={sectionHref('overview', preview)} onClick={(e) => go('overview', e)} />
              <MenuRow
                part="wishlist"
                k="o"
                icon={<Heart />}
                label="Wishlist"
                note={`${saved} saved`}
                href={sectionHref('wishlist', preview)}
                onClick={(e) => go('wishlist', e)}
              />
              <hr className={m.hr} />
              <MenuRow part="whatsapp" k="g" icon={<MessageCircle />} label="Help on WhatsApp" href={WHATSAPP_HREF} external />
              <button type="button" className={`${m.row} ${m.red}`} data-part="logout" onClick={logOut} style={LOGOUT_TINT}>
                <span className={m.icon} aria-hidden>
                  <LogOut />
                </span>
                <span className={m.label}>Log out</span>
              </button>
            </nav>
          </div>,
          document.body,
        )}
    </>
  );
}

const LOGOUT_TINT = { '--t': '#FBEAE6', '--c': '#991B1B' } as CSSProperties;

function MenuRow({
  part,
  k,
  icon,
  label,
  note,
  href,
  onClick,
  external,
}: {
  part: string;
  k: Tint;
  icon: ReactNode;
  label: string;
  note?: string;
  href: string;
  onClick?: (e: MouseEvent) => void;
  external?: boolean;
}) {
  const inner = (
    <>
      <span className={m.icon} style={tint(k)} aria-hidden>
        {icon}
      </span>
      <span className={m.label}>{label}</span>
      {note && <small className={m.note}>{note}</small>}
    </>
  );
  return external ? (
    <a className={m.row} data-part={part} href={href} target="_blank" rel="noopener noreferrer">
      {inner}
    </a>
  ) : (
    <a className={m.row} data-part={part} href={href} onClick={onClick}>
      {inner}
    </a>
  );
}
