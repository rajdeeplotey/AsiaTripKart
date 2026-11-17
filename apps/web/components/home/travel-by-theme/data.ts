import { formatINR, packages, themes } from '@/lib/content';
import { photo } from '@/lib/images';

/* Data for the Travel by theme section (TravelByTheme). Server-side only: the section receives plain objects as props. */

export type Img = { src: string; alt: string; focus?: string };
export type TripView = { slug: string; title: string; price: string; href: string; img: Img };
export type ThemeView = { slug: string; name: string; href: string; tint: string; line: string; img: Img; trips: TripView[] };

// The nine theme photos and lines (from the earlier Travel by theme turntable section, since removed). Photos in
// public/images/home are from Pexels (credits in public/images/home/CREDITS.md); Wildlife reuses the Thailand page's
// elephant sanctuary photo (Unsplash).
const LOOK: Record<string, { src: string; alt: string; line: string; focus?: string }> = {
  honeymoon: { src: '/images/home/theme-honeymoon.webp', alt: 'An overwater villa and its jetty above a clear turquoise lagoon in the Maldives', line: 'Overwater villas, private dinners and nothing on the schedule.' },
  family: { src: '/images/home/theme-family.webp', alt: 'A father lifting his young son out of a swimming pool in a splash of water', line: 'Short transfers, big pools and days that work for every age.' },
  adventure: { src: '/images/home/theme-adventure.webp', alt: 'Kayakers paddling under a limestone cave arch in Ha Long Bay, Vietnam', line: 'Kayaks, caves and trails, with a guide who knows the way back.' },
  luxury: { src: '/images/home/theme-luxury.webp', alt: 'An infinity pool edged with palms above the sea at a tropical resort', line: 'Five-star stays, private cars and tables that are hard to book.' },
  pilgrimage: { src: '/images/home/theme-pilgrimage.webp', alt: 'A priest raising a flaming lamp during the evening Ganga Aarti on the ghats of Varanasi, India', line: 'Sacred routes planned around the right days and timings.' },
  wellness: { src: '/images/home/theme-wellness.webp', alt: 'A woman holding a yoga pose on the beach at sunrise in Bali, Indonesia', line: 'Yoga at sunrise, spa afternoons and food that helps.' },
  festival: { src: '/images/home/theme-festivals.webp', alt: 'Sky lanterns and fireworks over a lantern festival night in Chiang Mai, Thailand', line: 'Be there on the one week a year the whole city celebrates.' },
  wildlife: { src: '/images/thailand/elephants-chiang-mai.webp', alt: 'A mother elephant and her calf walking with a keeper at a sanctuary near Chiang Mai, Thailand', line: 'National parks and sanctuaries with responsible operators.', focus: '55% 50%' },
  cruise: { src: '/images/home/theme-cruises.webp', alt: 'A traditional junk cruise boat among the limestone islands of Ha Long Bay, Vietnam', line: 'Unpack once and wake up somewhere new each morning.' },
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
    const look = LOOK[t.slug]!;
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
          img: { src: ph.src, alt: ph.alt },
        };
      });
    return {
      slug: t.slug,
      name: t.name,
      href: `/tour-packages?theme=${t.slug}`,
      tint: TINT[t.slug]!,
      line: look.line,
      img: { src: look.src, alt: look.alt, focus: look.focus },
      trips,
    };
  });
}
