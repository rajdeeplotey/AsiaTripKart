import { formatINR, packages, themes } from '@/lib/content';
import { photo } from '@/lib/images';
import { DESTINATIONS } from '@/data/destinations';
import type { Focal } from './focalFit';
import { HONEYMOON_IMAGES, RING_IMAGES, THEME_TRIP_IMAGES, TRIP_IMAGES, WIDE_IMAGES } from './theme-images';
import BLUR from './blur.json';

/** The photo with its blur placeholder (scripts/theme-blur.mjs), shown while the photo loads. */
const withBlur = (img: Img): Img => ({ ...img, blur: (BLUR as Record<string, string>)[img.src] });

/* Data for the Travel by theme section (TravelByTheme). Server-side only: the section receives plain objects as props. */

/**
 * focus: object-position. focal: the subject's centre and the photo's size; the trip panels then place the subject in
 * the middle of the panel's visible area (focalFit.ts) instead. quality / sizes: next/image settings in place of the
 * section's (quality must be one of next.config's images.qualities). clear: the photo already has its own sunset
 * colours, so the panel darkens only behind the trip text (fading out by 45% of its height), not the whole photo.
 */
export type Img = { src: string; alt: string; focus?: string; focal?: Focal; quality?: number; sizes?: string; clear?: boolean; blur?: string };
/** place: the trip's destination ("Thailand", "Bali"), the label above its name on the panel. name: the name as shown
 *  there, without a leading "<place>:" (the label carries it); title stays the package's own name. places: the cities of
 *  the package's route, in order (the route the package cards print; the phone layout shows the first three). nights:
 *  the trip's length, shown on phones in place of the places when a trip has none. */
export type TripView = { slug: string; title: string; name: string; place: string; price: string; href: string; img: Img; places: string[]; nights: number };

/** A package's destination by name: the destination page whose catalogue country it is ("Bali Indonesia" → "Bali"),
 *  else the package's own country ("Thailand"). */
function placeOf(country: string) {
  return DESTINATIONS.find((d) => d.catalogCountry === country)?.name ?? country;
}

/** "Thailand: Phuket & Krabi Island Hopper" under the label "Thailand" → "Phuket & Krabi Island Hopper". A name whose
 *  part before the colon is not the destination ("Silk Road: …" in Uzbekistan), or with no colon, stays whole. */
function withoutPlace(title: string, place: string) {
  const i = title.indexOf(':');
  return i > 0 && title.slice(0, i).trim().toLowerCase() === place.toLowerCase() ? title.slice(i + 1).trim() : title;
}
/**
 * img: the ring card photo (portrait). wide: a landscape photo for the theme's single panel when it has no packages.
 * who: the heading's phrase ("Trips for {who}"). count / from: the number of packages in the theme and the lowest
 * price among them, exactly as the theme's listing page (/tour-packages?theme=…) filters and prints them.
 */
export type ThemeView = {
  slug: string;
  name: string;
  href: string;
  tint: string;
  line: string;
  who: string;
  count: number;
  from?: string;
  img: Img;
  wide?: Img;
  trips: TripView[];
};

// The heading's phrase per theme: "Trips for honeymooners".
const WHO: Record<string, string> = {
  honeymoon: 'honeymooners',
  family: 'families',
  adventure: 'adventurers',
  luxury: 'luxury lovers',
  pilgrimage: 'pilgrims',
  wellness: 'wellness seekers',
  festival: 'festival lovers',
  wildlife: 'wildlife lovers',
  cruise: 'cruise lovers',
};

// The line under each theme name.
const LINE: Record<string, string> = {
  honeymoon: 'Overwater villas, private dinners and nothing on the schedule.',
  family: 'Short transfers, big pools and days that work for every age.',
  adventure: 'Kayaks, caves and trails, with a guide who knows the way back.',
  luxury: 'Five-star stays, private cars and tables that are hard to book.',
  pilgrimage: 'Sacred routes planned around the right days and timings.',
  wellness: 'Yoga at sunrise, spa afternoons and food that helps.',
  festival: 'Be there on the one week a year the whole city celebrates.',
  wildlife: 'National parks and sanctuaries with responsible operators.',
  cruise: 'Unpack once and wake up somewhere new each morning.',
};

// The soft glow behind the ring, per theme (from the reference design).
const TINT: Record<string, string> = {
  honeymoon: '#FBDDD6', family: '#FFE9B3', adventure: '#D5EBD3', luxury: '#EADFC4', pilgrimage: '#F8DDBB',
  wellness: '#CFEBE0', festival: '#FDD6B8', wildlife: '#DCE8BF', cruise: '#CCE3F3',
};

/** Up to 3 packages per theme, in the listing page's default order (the packages array, filtered by theme). */
const MAX_TRIPS = 3;

/** This section's order: these themes first, then the rest in the site's theme order. Other pages keep that order. */
const FIRST = ['festival'];

export function themeViews(): ThemeView[] {
  const ordered = [...FIRST.flatMap((s) => themes.filter((t) => t.slug === s)), ...themes.filter((t) => !FIRST.includes(t.slug))];
  return ordered.map((t) => {
    // The listing page's theme filter (app/tour-packages/page.tsx, with no search or budget).
    const all = packages.filter((p) => p.themes.includes(t.slug));
    const prices = all.map((p) => p.price).filter((n) => Number.isFinite(n) && n > 0);
    const trips = all
      .slice(0, MAX_TRIPS)
      .map((p): TripView => {
        const ph = photo(p.photos[0]!);
        const place = placeOf(p.country);
        return {
          slug: p.slug,
          title: p.title,
          name: withoutPlace(p.title, place),
          place,
          price: formatINR(p.price),
          places: p.route.map((r) => r.city).filter(Boolean),
          nights: p.nights,
          // No package pages exist yet: the listing filtered to this one trip.
          href: `/tour-packages?q=${encodeURIComponent(p.title)}`,
          // Under Honeymoon, the owner's honeymoon photo for the trip; else this category's own photo of the trip
          // (THEME_TRIP_IMAGES); else the trip's own photo; else the package's first photo.
          img: withBlur((t.slug === 'honeymoon' ? HONEYMOON_IMAGES[p.slug] : THEME_TRIP_IMAGES[t.slug]?.[p.slug]) ?? TRIP_IMAGES[p.slug] ?? { src: ph.src, alt: ph.alt }),
        };
      });
    return {
      slug: t.slug,
      name: t.name,
      href: `/tour-packages?theme=${t.slug}`,
      tint: TINT[t.slug]!,
      line: LINE[t.slug]!,
      who: WHO[t.slug] ?? t.name.toLowerCase(),
      count: all.length,
      from: prices.length ? formatINR(Math.min(...prices)) : undefined,
      img: RING_IMAGES[t.slug]!,
      wide: WIDE_IMAGES[t.slug] && withBlur(WIDE_IMAGES[t.slug]!),
      trips,
    };
  });
}
