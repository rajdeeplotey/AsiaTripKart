import { redirect } from 'next/navigation';
import { TourPackagesView } from '@/components/tour-packages/TourPackagesView';
import { parseChoices } from '@/components/tour-packages/filters';
import { listingCategories, listingPlaces, listingStats, listingTrips } from '@/components/tour-packages/listing-trips';
import { heroSlides } from '@/lib/content';
import { DESTINATION_SLUGS, getDestination, type DestinationData } from '@/lib/destinations';
import { photo } from '@/lib/images';
import { countryPageHref } from '@/lib/destination-links';

export type Search = Record<string, string | string[] | undefined>;

// Phones: the banner is the homepage's first hero photo (El Nido), at the focus that slide uses on phones.
const EL_NIDO = heroSlides.find((h) => h.photo === 'hero_el_nido');
const BANNER = { src: photo('hero_el_nido').src, position: EL_NIDO?.focusPhone ?? '50% 60%' };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/**
 * "Asia tour packages": every trip from every destination, from the sample data files (lib/destinations). The page loads the whole list once; search, destination, trip length, budget, category
 * and sort then work in the browser and live in the address (components/tour-packages).
 * Two routes show it: /tour-packages itself, built ahead (no choices in the address, so it opens at once), and
 * /tour-packages/choices, made on the visit for an address with choices (middleware.ts sends /tour-packages?… there,
 * the address does not change), so a shared or typed address shows its results straight from the server, as before.
 * An exact search for a country with its own page (lib/destination-links) still moves there, for old or typed URLs.
 */
export async function ExplorePage({ sp }: { sp: Search }) {
  const country = countryPageHref(one(sp.q), one(sp.theme));
  if (country) redirect(country);

  // The showcase reads the sample data files (no database).
  const all = DESTINATION_SLUGS.map((s) => getDestination(s)).filter((d): d is DestinationData => !!d);
  const trips = listingTrips(all);
  const categories = listingCategories();
  const destinationList = [...new Map(trips.map((t) => [t.destination.slug, t.destination])).values()].sort((a, b) => a.name.localeCompare(b.name));
  const initial = parseChoices(sp, { destinations: destinationList.map((d) => d.slug), categories: categories.map((c) => c.slug) });

  return (
    <TourPackagesView
      trips={trips}
      categories={categories}
      destinations={destinationList}
      initial={initial}
      places={listingPlaces(all, trips)}
      stats={listingStats(all, trips)}
      banner={BANNER}
    />
  );
}
