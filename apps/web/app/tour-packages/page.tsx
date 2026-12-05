import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { TourPackagesView } from '@/components/tour-packages/TourPackagesView';
import { parseChoices, type Category, type ListingTrip } from '@/components/tour-packages/filters';
import { themes } from '@/lib/content';
import { DESTINATION_SLUGS, getDestination, type DestinationData } from '@/lib/destinations';
import { countryPageHref } from '@/lib/destination-links';
import { STYLE_LABELS } from '@/data/destinations/styles';
import { fromPrice, packageHref } from '@/lib/trips';

export const metadata: Metadata = {
  title: 'Asia Tour Packages',
  description: 'Compare holiday packages across Asia by destination, theme and budget.',
};

type Search = Record<string, string | string[] | undefined>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The card name: the title without a leading "<destination>:" (the card's label already names the destination). */
function cardName(title: string, destination: string): string {
  const first = destination.split(/[\s,]+/)[0] ?? destination;
  for (const prefix of [destination, first]) {
    const m = title.match(new RegExp(`^${escapeRe(prefix)}\\s*[:–—-]\\s*`, 'i'));
    if (m) return title.slice(m[0].length);
  }
  return title;
}

/**
 * "Asia tour packages" (/tour-packages): every trip from every destination, from the sample data files (lib/destinations).
 * The page loads the whole list once; search, destination,
 * trip length, budget, category and sort then work in the browser and live in the address (components/tour-packages).
 * An exact search for a country with its own page (lib/destination-links) still moves there, for old or typed URLs.
 */
export default async function TourPackagesPage({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const country = countryPageHref(one(sp.q), one(sp.theme));
  if (country) redirect(country);

  // The showcase reads the sample data files (no database).
  const destinations = DESTINATION_SLUGS.map((s) => getDestination(s)).filter((d): d is DestinationData => !!d);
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
      });
    }
  }

  // The site's trip categories, in the order the site already uses them (lib/content themes: footer, home, this page).
  const categories: Category[] = themes.map((t) => ({ slug: t.slug, name: t.name }));
  const destinationList = [...new Map(trips.map((t) => [t.destination.slug, t.destination])).values()].sort((a, b) => a.name.localeCompare(b.name));
  const initial = parseChoices(sp, { destinations: destinationList.map((d) => d.slug), categories: categories.map((c) => c.slug) });

  return <TourPackagesView trips={trips} categories={categories} destinations={destinationList} initial={initial} />;
}
