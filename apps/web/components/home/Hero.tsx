import { heroCopy, heroSlides } from '@/lib/content';
import { getDestination } from '@/lib/destinations';
import { destinationHref, lowestPrice } from '@/lib/trips';
import { HeroClient, type HeroLink, type HeroPill } from './HeroClient';

/**
 * Homepage hero. Works out two things per slide:
 * - its "Explore <country> trips" link (desktop copy block), only when that destination page exists (getDestination
 *   finds it; the page itself 404s otherwise), so the hero never links to a missing page;
 * - its phone pill (below 1024px): the slide's own destination (the country its photo and caption show), with the real
 *   number of trips, the lowest per-person price and its page, read from the same data as that page. A slide whose
 *   place has no page (El Nido, Philippines) gets null: its pill shows the desktop search button's own count, price and
 *   target (HeroSearch), which is what the desktop shows on that slide.
 */
export function Hero() {
  const links: (HeroLink | null)[] = heroSlides.map((s) => {
    const link = heroCopy(s).link;
    return link && getDestination(link.slug) ? { href: destinationHref(link.slug), name: link.name } : null;
  });
  const pills: (HeroPill | null)[] = heroSlides.map((s) => {
    const d = s.destination ? getDestination(s.destination) : undefined;
    if (!d) return null;
    return { name: d.config.name, href: destinationHref(d.config.slug), count: d.packages.length, minPrice: d.packages.length ? lowestPrice(d.packages) : 0 };
  });
  return <HeroClient links={links} pills={pills} />;
}
