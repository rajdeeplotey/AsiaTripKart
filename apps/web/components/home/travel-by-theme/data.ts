import { formatINR, packages, themes } from '@/lib/content';
import { photo } from '@/lib/images';
import { RING_IMAGES, TRIP_IMAGES, WIDE_IMAGES } from './theme-images';

/* Data for the Travel by theme section (TravelByTheme). Server-side only: the section receives plain objects as props. */

export type Img = { src: string; alt: string; focus?: string };
export type TripView = { slug: string; title: string; price: string; href: string; img: Img };
/** img: the ring card photo (portrait). wide: a landscape photo for the theme's single panel when it has no packages. */
export type ThemeView = { slug: string; name: string; href: string; tint: string; line: string; img: Img; wide?: Img; trips: TripView[] };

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

export function themeViews(): ThemeView[] {
  return themes.map((t) => {
    const trips = packages
      .filter((p) => p.themes.includes(t.slug))
      .slice(0, MAX_TRIPS)
      .map((p): TripView => {
        const ph = photo(p.photos[0]!);
        return {
          slug: p.slug,
          title: p.title,
          price: formatINR(p.price),
          // No package pages exist yet: the listing filtered to this one trip.
          href: `/tour-packages?q=${encodeURIComponent(p.title)}`,
          // This section's own photo of the place named, else the package's first photo.
          img: TRIP_IMAGES[p.slug] ?? { src: ph.src, alt: ph.alt },
        };
      });
    return {
      slug: t.slug,
      name: t.name,
      href: `/tour-packages?theme=${t.slug}`,
      tint: TINT[t.slug]!,
      line: LINE[t.slug]!,
      img: RING_IMAGES[t.slug]!,
      wide: WIDE_IMAGES[t.slug],
      trips,
    };
  });
}
