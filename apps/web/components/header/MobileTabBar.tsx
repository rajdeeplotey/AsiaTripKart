'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Compass, Heart, House, Luggage, User } from 'lucide-react';
import { useWishBadge, wishlistStyles as ws } from '@/components/wishlist/WishlistHost';

// Mirrors the future app's bottom tabs (sitemap §6).
// Trips and Account have no pages yet (they need login), so they still point at the home page anchors.
const TABS = [
  { href: '/', label: 'Home', Icon: House, match: (p: string) => p === '/' },
  { href: '/tour-packages', label: 'Explore', Icon: Compass, match: (p: string) => /^\/(tour-packages|packages|destinations)(\/|$)/.test(p) },
  { href: '/#trips', label: 'Trips', Icon: Luggage, match: () => false },
  { href: '/wishlist', label: 'Wishlist', Icon: Heart, match: (p: string) => p.startsWith('/wishlist') },
  { href: '/#account', label: 'Account', Icon: User, match: () => false },
];

export function MobileTabBar() {
  const path = usePathname();
  const wish = useWishBadge();
  return (
    <nav aria-label="Primary" className="fixed inset-x-0 bottom-0 z-header border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden">
      {/* Row height from --tabbar-row (styles/mobile.css, 4rem as before); --tabbar-h adds the home indicator. */}
      <ul className="grid h-[var(--tabbar-row,4rem)] grid-cols-5">
        {TABS.map(({ href, label, Icon, match }) => {
          const active = match(path);
          const isWish = label === 'Wishlist';
          return (
            <li key={label}>
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                aria-label={isWish && wish.count ? `Wishlist, ${wish.count} saved` : undefined}
                className={`flex h-full flex-col items-center justify-center gap-1 text-[11px] font-semibold ${active ? 'text-primary' : 'text-ink-500'}`}
              >
                {isWish ? (
                  // Fly-to target for saved trips; bounces and updates the badge when a thumbnail lands.
                  <span key={wish.bump} data-wishlist-target="tab" className={`${ws.target} ${wish.bump ? ws.bounce : ''}`}>
                    <Icon aria-hidden className="h-5 w-5" fill={active ? 'currentColor' : 'none'} />
                    {wish.text && <span aria-hidden className={ws.badge}>{wish.text}</span>}
                  </span>
                ) : (
                  <Icon aria-hidden className="h-5 w-5" />
                )}
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
