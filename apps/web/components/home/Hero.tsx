import { heroCopy, heroSlides } from '@/lib/content';
import { getDestination } from '@/lib/destinations';
import { destinationHref, lowestPrice } from '@/lib/trips';
import { HeroClient, type HeroLink, type HeroOffer } from './HeroClient';

/**
 * Homepage hero. Runs on the server so each slide's offer (phones) comes from its destination's real packages: the same
 * list, count and lowest per-person price its listing page (/destinations/<slug>) shows. A slide with no destination,
 * or whose destination has no packages yet, gets null and shows the general fallback.
 * Each slide's "Explore <country> trips" link (its copy block) is only given when that destination page exists
 * (getDestination finds it; the page itself 404s otherwise), so the hero never links to a missing page.
 */
export function Hero() {
  const offers: (HeroOffer | null)[] = heroSlides.map((s) => {
    const d = s.destination ? getDestination(s.destination) : undefined;
    if (!d) return null;
    // A destination page with no trips yet (Singapore, Malaysia): the slide still names its own country and links to
    // its page (count 0: no trips line, no price), so the phone block never shows another place than the photo.
    if (d.packages.length === 0) return { name: d.config.name, href: destinationHref(d.config.slug), count: 0, minPrice: 0 };
    return { name: d.config.name, href: destinationHref(d.config.slug), count: d.packages.length, minPrice: lowestPrice(d.packages) };
  });
  const links: (HeroLink | null)[] = heroSlides.map((s) => {
    const link = heroCopy(s).link;
    return link && getDestination(link.slug) ? { href: destinationHref(link.slug), name: link.name } : null;
  });
  return <HeroClient offers={offers} links={links} />;
}
