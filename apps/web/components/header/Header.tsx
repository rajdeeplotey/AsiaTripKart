'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Heart, Menu, MessageCircle } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';
import { useScrolled } from '@/hooks/useScrolled';
import { CurrencyLanguageButton } from './CurrencyLanguageButton';
import { MegaMenu } from './MegaMenu';
import { MobileDrawer } from './MobileDrawer';
import { Logo } from '@/components/ui/Logo';
import { WHATSAPP_HREF } from '@/lib/content';
import { isFullHeroPath } from '@/data/destinations/hero-layout';
import { useWishBadge, WishlistHost, wishlistStyles as ws } from '@/components/wishlist/WishlistHost';
import { AccountButton } from '@/components/account/menu/AccountButton';
import { useSession } from '@/components/account/session';
import { FitSwitch } from '@/components/dev/FitSwitch';

const SOLID_AFTER_PX = 80;

/**
 * `transparent` overlays a hero and turns solid after scrolling; `solid` is white from the start.
 * With no `variant`, the home page and full-cover destination pages get `transparent`; every other page gets `solid`.
 */
export function Header({ variant, savedCount = 0, userName }: { variant?: 'transparent' | 'solid'; savedCount?: number; userName?: string }) {
  // Wishlist count from the shared store (lib/wishlist); bumps when a saved trip's thumbnail lands here.
  const wish = useWishBadge();
  // Signed in: the account's own count of saved trips from the server, when it has one (Part 6).
  const session = useSession();
  const accountSaved = session.status === 'in' ? (session.account.counts.savedTrips ?? 0) : 0;
  const saved = Math.max(wish.count, savedCount, accountSaved);
  // The home page, and destination pages with a full-screen cover (data/destinations/hero-layout.ts), start see-through.
  const path = usePathname();
  const overHero = path === '/' || isFullHeroPath(path);
  const resolved = variant ?? (overHero ? 'transparent' : 'solid');
  const scrolled = useScrolled(SOLID_AFTER_PX);
  const [menuOpen, setMenuOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  // The phone menu stays on the page while it closes, then gives focus back to this button.
  const menuButton = useRef<HTMLButtonElement>(null);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const onMenuOpenChange = useCallback((open: boolean) => setMenuOpen(open), []);
  const solid = resolved === 'solid' || scrolled;
  // An open dropdown has always turned the bar white, so that stays part of its effect.
  const transparent = !solid && !menuOpen;

  // Set per element rather than on <header>, so the dropdown panels inside it keep their own font and focus ring.
  const ring = transparent ? 'focus-visible:outline-white' : 'focus-visible:outline-[#14110F]';
  const manrope = '[font-family:var(--font-manrope)]';
  const utilityLink = `flex h-full items-center whitespace-nowrap transition-colors duration-200 ${transparent ? 'hover:text-white' : 'hover:text-[#14110F]'} ${ring}`;
  // Phones: 38px circles with a 44px tap area (the ::before). Desktop heart: 40px.
  const round = `relative grid h-[38px] w-[38px] shrink-0 place-items-center rounded-full transition-colors duration-200 before:absolute before:-inset-[3px] before:content-[''] lg:h-10 lg:w-10 lg:before:hidden ${ring}`;
  const savedColors = transparent ? 'bg-white/[0.14] text-white' : 'bg-[#F6F3EF] text-[#14110F]';
  const mobileColors = transparent ? 'bg-white/[0.16] text-white' : 'bg-[#F6F3EF] text-[#14110F]';

  return (
    <>
      {/* The solid header is fixed, so it leaves the page flow; solid pages reserve its height here. */}
      {resolved === 'solid' && <div aria-hidden className="h-header-sticky lg:h-header" />}
      <header className={`inset-x-0 top-0 z-header ${solid ? 'fixed' : 'absolute'} ${scrolled && resolved === 'transparent' ? 'animate-header-in' : ''}`}>
        {transparent && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-44"
            style={{ background: 'linear-gradient(180deg, rgba(8,12,10,0.7) 0%, rgba(8,12,10,0) 100%)' }}
          />
        )}

        {/* Utility bar. Invisible when collapsed so keyboard focus can't land inside it. */}
        <div
          className={`relative z-10 hidden transition-[height,background-color,color] duration-200 lg:block ${manrope} ${
            solid ? 'invisible h-0 overflow-hidden' : 'h-header-utility border-b'
          } ${transparent ? 'border-white/[0.14] text-[#E8E2D8]' : 'border-[#E3DDD5] bg-white text-[#5E564E]'}`}
        >
          <div className="container-av flex h-full items-center justify-between text-[11.5px] font-medium">
            <div className="flex h-full items-center gap-6">
              <a href="tel:+911800000000" className={utilityLink}>24×7 · 1800 000 000</a>
              <a href={WHATSAPP_HREF} target="_blank" rel="noopener noreferrer" className={utilityLink}>WhatsApp an expert</a>
            </div>
            <div className="flex h-full items-center gap-5">
              <CurrencyLanguageButton className={utilityLink} />
              <Link href="/#footer" className={utilityLink}>Find an office</Link>
              <Link href="/account" className={utilityLink}>{session.status === 'in' ? 'My account' : (userName ?? 'Log in')}</Link>
            </div>
          </div>
        </div>

        {/* Main row */}
        <div className={`transition-[background-color,box-shadow] duration-200 ${transparent ? '' : 'bg-white shadow-[0_2px_16px_rgba(0,0,0,0.08)]'}`}>
          {/* Desktop: logo | menu | buttons on a 1fr auto 1fr grid, so the menu is centred on the page (the side columns never
              shrink below their content, so nothing overlaps on narrow desktops). */}
          <div className="container-av relative flex h-header-sticky items-center justify-between gap-5 lg:grid lg:h-header lg:grid-cols-[minmax(max-content,1fr)_auto_minmax(max-content,1fr)] lg:gap-6">
            <Logo inverted={transparent} className={`lg:justify-self-start ${ring}`} widthClass="w-[124px] lg:w-[164px]" />

            <MegaMenu inverted={transparent} onOpenChange={onMenuOpenChange} />

            <div className={`hidden shrink-0 items-center gap-2.5 lg:flex lg:justify-self-end ${manrope}`}>
              {/* Desktop account (Part 6): "Log in", or the initials and first name that open the account menu. */}
              <AccountButton transparent={transparent} ring={ring} />
              <Link href="/wishlist" data-wishlist-target="header" aria-label={saved > 0 ? `Wishlist, ${saved} saved` : 'Wishlist'} className={`${round} ${savedColors}`}>
                <Heart key={wish.bump} aria-hidden size={17} className={wish.bump ? ws.bounce : undefined} />
                {saved > 0 && (
                  <span key={`b${wish.bump}`} aria-hidden className={`absolute -right-0.5 -top-0.5 grid h-[1.125rem] min-w-[1.125rem] place-items-center rounded-full bg-[#C4401A] px-1 text-[0.6875rem] font-bold leading-none text-white ${wish.bump ? ws.bounce : ''}`}>
                    {saved > 9 ? '9+' : saved}
                  </span>
                )}
              </Link>
              <Link
                href="/#plan-my-trip"
                className={`flex h-10 items-center whitespace-nowrap rounded-[1.25rem] border-[1.5px] px-[18px] text-[14.5px] font-semibold transition-colors duration-200 ${ring} ${
                  transparent ? 'border-white/70 text-white hover:bg-white/[0.12]' : 'border-[#14110F] text-[#14110F] hover:bg-[#F6F3EF]'
                }`}
              >
                Talk to an expert
              </Link>
            </div>

            <div className="flex shrink-0 items-center gap-2 lg:hidden">
              <a href={WHATSAPP_HREF} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp an expert" className={`${round} ${mobileColors}`}>
                <MessageCircle aria-hidden size={18} />
              </a>
              <button ref={menuButton} type="button" aria-label="Open menu" onClick={() => setDrawerOpen(true)} className={`${round} ${mobileColors}`}>
                <Menu aria-hidden size={18} />
              </button>
            </div>
          </div>
        </div>
      </header>
      <MobileDrawer open={drawerOpen} onClose={closeDrawer} returnFocusTo={menuButton} />
      {/* Wishlist burst, flying thumbnail, toast and live region: one per page (the header is on every page). */}
      <WishlistHost />
      {/* Development only: the screen-fit strength chip (never in a production build; the branch is removed there). */}
      {process.env.NODE_ENV === 'development' && <FitSwitch />}
    </>
  );
}
