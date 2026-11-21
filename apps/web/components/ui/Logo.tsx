'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { MouseEvent } from 'react';

const HORIZONTAL = { width: 1600, height: 196 };
const STACKED = { width: 1200, height: 356 };

/**
 * Official AsiaTripKart logo. `inverted` swaps to the white-lettered copy for dark backgrounds.
 * `stacked` is the taller lockup for roomy spots; the default wide lockup fits the header and drawer.
 * Clicking it always lands at the top of the home page: from another page the navigation does that, and on the home
 * page itself (where a link to the same page does nothing) it scrolls back up. `onClick` runs first (e.g. the mobile
 * menu closes).
 */
export function Logo({
  inverted = false,
  stacked = false,
  className = '',
  widthClass = 'w-[10.5rem] sm:w-[12.5rem] lg:w-[8.4rem] xl:w-[12.5rem]',
  onClick,
}: {
  inverted?: boolean;
  stacked?: boolean;
  className?: string;
  /** Width of the wide lockup (the height follows). The site header passes its own, smaller sizes. */
  widthClass?: string;
  onClick?: () => void;
}) {
  const path = usePathname();
  const toTop = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.();
    if (path !== '/' || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return; // new tab etc.: as usual
    e.preventDefault();
    if (window.location.hash) window.history.replaceState(window.history.state, '', '/');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Next frame: a menu that just closed has given the page its scrolling back.
    requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: reduce ? 'instant' : 'smooth' }));
  };
  if (stacked) {
    return (
      <Link href="/" aria-label="AsiaTripKart home" onClick={toTop} className="block w-[12.5rem]">
        <Image src={`/brand/asiatripkart-stacked${inverted ? '-white' : ''}.png`} alt="" {...STACKED} sizes="200px" className="h-auto w-full" />
      </Link>
    );
  }
  // Both copies stay mounted so the header can cross-fade between them as it turns solid on scroll.
  return (
    <Link href="/" aria-label="AsiaTripKart home" onClick={toTop} className={`relative block shrink-0 ${widthClass} ${className}`}>
      <Image src="/brand/asiatripkart-horizontal.png" alt="" {...HORIZONTAL} priority sizes="200px" className={`h-auto w-full transition-opacity duration-300 ${inverted ? 'opacity-0' : 'opacity-100'}`} />
      <Image src="/brand/asiatripkart-horizontal-white.png" alt="" {...HORIZONTAL} priority sizes="200px" className={`absolute inset-0 h-auto w-full transition-opacity duration-300 ${inverted ? 'opacity-100' : 'opacity-0'}`} />
    </Link>
  );
}
