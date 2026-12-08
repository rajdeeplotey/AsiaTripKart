// "Asia tour packages" (/tour-packages): every published trip of every destination as a list row, with its search
// words and themes. Shared by the page and the team desk's checks (TD3: a trip added in the desk is listed, searched
// and themed by exactly this code). Pure: tests/trip-desk.test.ts.
import { STYLE_LABELS } from '@/data/destinations/styles';
import { themes } from '@/lib/content';
import type { DestinationData } from '@/lib/destinations';
import { cardName } from '@/lib/card-name';
import { fromPrice, packageHref, wishFromPackage } from '@/lib/trips';
import type { Category, ListingTrip } from './filters';

/** A destination in the page's choices. `image`: its own cover photo (the round place photos on phones). */
export type ListingPlace = { slug: string; name: string; image?: { src: string; alt: string } };

/** The destinations that have trips, A to Z, each with a plain photo: its hero photo, or its first trip's photo. (Not
 *  the owner's cover posters: some of them have the place's name painted on, which a 62px circle cannot show.) */
export function listingPlaces(destinations: DestinationData[], trips: ListingTrip[]): ListingPlace[] {
  const firstTrip = new Map<string, ListingTrip>();
  for (const t of trips) if (!firstTrip.has(t.destination.slug)) firstTrip.set(t.destination.slug, t);
  return destinations
    .filter((d) => firstTrip.has(d.config.slug))
    .map((d) => {
      const hero = d.images['hero-mobile'] ?? d.images.hero;
      const image = hero ? { src: hero.src, alt: hero.alt } : firstTrip.get(d.config.slug)!.image;
      return { slug: d.config.slug, name: d.config.name, image };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** The phone banner's numbers, all from the trips listed: how many trips, in how many countries (a region or city
 *  counts as its country: Kashmir and Kerala are India), and the lowest "from" price. */
export function listingStats(destinations: DestinationData[], trips: ListingTrip[]): { trips: number; countries: number; from: number | null } {
  const withTrips = new Set(trips.map((t) => t.destination.slug));
  const countries = new Set(destinations.filter((d) => withTrips.has(d.config.slug)).map((d) => (d.config.jsonLdCountry ?? d.config.name).toLowerCase()));
  return { trips: trips.length, countries: countries.size, from: trips.length ? Math.min(...trips.map((t) => t.price)) : null };
}

export { cardName };

export function listingTrips(destinations: DestinationData[]): ListingTrip[] {
  const trips: ListingTrip[] = [];
  for (const d of destinations) {
    for (const p of d.packages) {
      // The trip's own listing photo (the first of its gallery), exactly as its destination's listing cards show it.
      const photo = d.images[p.images[0] ?? ''];
      const price = fromPrice(p);
      if (!photo || !(price > 0)) continue;
      const categories = themes.filter((t) => (p.styles as string[]).includes(t.slug));
      trips.push({
        slug: p.slug,
        title: p.title,
        name: cardName(p.title, d.config.name),
        destination: { slug: d.config.slug, name: d.config.name },
        nights: p.nights,
        route: p.cities.map((c) => `${c.name} ${c.nights}N`).join(' → '),
        cities: p.cities.map((c) => c.name),
        price,
        href: packageHref(p),
        image: { src: photo.src, alt: photo.alt },
        categories: categories.map((c) => c.slug),
        categoryNames: [...categories.map((c) => c.name), ...p.styles.map((s) => STYLE_LABELS[s]).filter(Boolean)],
        order: trips.length,
        ...(p.badge ? { badge: p.badge } : {}),
        wish: wishFromPackage(p, photo, d.config.name),
      });
    }
  }
  return trips;
}

/** The site's trip categories, in the order the site already uses them (lib/content themes: footer, home, this page). */
export const listingCategories = (): Category[] => themes.map((t) => ({ slug: t.slug, name: t.name }));
