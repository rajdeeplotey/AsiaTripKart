import { heroSlides } from '@/lib/content';
import { getDestination } from '@/lib/destinations';
import { destinationHref, lowestPrice } from '@/lib/trips';
import { HeroClient, type HeroOffer } from './HeroClient';

/**
 * Homepage hero. Runs on the server so each slide's offer (phones) comes from its destination's real packages: the same
 * list, count and lowest per-person price its listing page (/destinations/<slug>) shows. A slide with no destination,
 * or whose destination has no packages yet, gets null and shows the general fallback.
 */
export function Hero() {
  const offers: (HeroOffer | null)[] = heroSlides.map((s) => {
    const d = s.destination ? getDestination(s.destination) : undefined;
    if (!d || d.packages.length === 0) return null;
    return { name: d.config.name, href: destinationHref(d.config.slug), count: d.packages.length, minPrice: lowestPrice(d.packages) };
  });
  return <HeroClient offers={offers} />;
}
