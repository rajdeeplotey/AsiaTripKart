// Turns the site-wide catalogue packages (lib/content.ts) into destination-page packages. Only what the catalogue
// holds is filled in (route, nights, photos, inclusions, price and its real compare-at price, rating, badge); every
// field it doesn't hold stays empty, so the trip page hides that section instead of showing invented content.
import { packages as CATALOGUE, type Package as CataloguePackage } from '@/lib/content';
import { allPhotos } from '@/lib/images';
import { STYLE_LABELS } from '@/data/destinations/styles';
import type { ImageMeta, Package, TripStyle } from '@/data/destinations/types';

const KNOWN = new Set(Object.keys(STYLE_LABELS));
const SITE_PHOTOS = new Map(allPhotos().map((p) => [p.key, p]));

/** Image key of a site photo (lib/images.ts) inside a destination's image set. */
export const sitePhotoKey = (key: string) => `site:${key}`;

/** The catalogue photos as destination images (they have no blur placeholder; the page shows the shimmer instead). */
export function sitePhotos(keys: string[]): Record<string, ImageMeta> {
  const out: Record<string, ImageMeta> = {};
  for (const k of keys) {
    const p = SITE_PHOTOS.get(k);
    if (!p) continue;
    out[sitePhotoKey(k)] = {
      src: p.src,
      width: p.width,
      height: p.height,
      alt: p.alt,
      caption: p.title,
      credit: { photographer: p.credit.author, profile: null, source: p.credit.page, licence: p.credit.license },
    };
  }
  return out;
}

const INCLUDED_LINES: Record<string, string> = {
  hotel: 'Hotel stays',
  meals: 'Meals as per the package',
  transfers: 'Transfers',
  sightseeing: 'Sightseeing',
  flights: 'Flights',
};

function toPackage(p: CataloguePackage, destination: string, order: number): Package {
  const styles = p.themes.filter((t): t is TripStyle => KNOWN.has(t));
  const pct = p.compareAt > p.price ? Math.round(((p.compareAt - p.price) / p.compareAt) * 100) : 0;
  return {
    slug: p.slug,
    title: p.title,
    destination,
    accentWords: 2,
    category: styles.slice(0, 2).map((s) => STYLE_LABELS[s]).join(' · '),
    styles,
    nights: p.nights,
    days: p.nights + 1,
    cities: p.route.map((r) => ({ name: r.city, nights: r.nights })),
    highlights: [],
    images: p.photos.map(sitePhotoKey),
    inclusions: {
      hotels: p.inclusions.includes('hotel'),
      sightseeing: p.inclusions.includes('sightseeing'),
      transfers: p.inclusions.includes('transfers'),
      meals: p.inclusions.includes('meals'),
      visa: false,
      tourManager: false,
    },
    flightsIncluded: p.inclusions.includes('flights'),
    itinerary: [],
    included: p.inclusions.map((i) => INCLUDED_LINES[i]).filter((x): x is string => !!x),
    notIncluded: [],
    addOns: [],
    hotelsByTier: {},
    pricesByTier: {},
    price: p.price,
    defaultTier: 'standard',
    ...(pct > 0 ? { discountPct: pct, compareAt: p.compareAt } : {}),
    ...(p.badge ? { badge: p.badge } : {}),
    rating: p.rating,
    reviewCount: p.reviews,
    popularity: order,
    faq: [],
    thingsToNote: [],
    wishId: `pkg:${p.slug}`,
  };
}

/** The catalogue's packages for one destination, most booked first. */
export function cataloguePackages(country: string | undefined, destination: string): Package[] {
  if (!country) return [];
  return CATALOGUE.filter((p) => p.country === country)
    .sort((a, b) => (b.bookedThisWeek ?? 0) - (a.bookedThisWeek ?? 0))
    .map((p, i) => toPackage(p, destination, i + 1));
}
