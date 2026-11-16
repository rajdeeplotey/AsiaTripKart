// Wishlist snapshots for the site-wide sample packages (lib/content.ts), used by the homepage and /tour-packages cards.
import type { Package } from '@/lib/content';
import { listingHref } from '@/lib/destination-links';
import { photo } from '@/lib/images';
import type { WishItem } from '@/lib/wishlist';

export function wishFromContent(pkg: Package): Omit<WishItem, 'savedAt'> {
  const p = photo(pkg.photos[0]!);
  return {
    id: `pkg:${pkg.slug}`,
    slug: pkg.slug,
    country: pkg.country,
    title: pkg.title,
    image: p.src,
    imageAlt: p.alt,
    nights: pkg.nights,
    days: pkg.nights + 1,
    cities: pkg.route.map((r) => r.city),
    priceFrom: pkg.price,
    badge: pkg.badge,
    // These sample packages have no detail page yet; "View trip" opens the country's listing.
    href: listingHref(pkg.country),
  };
}
