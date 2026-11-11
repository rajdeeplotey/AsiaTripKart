// Homepage "Where travellers are heading" section (components/home/TrendingDestinations.tsx).
// To add a destination: add one entry to TRENDING below. If it's also in the Trending tab, give it a `trendingRank`.
// Prices are not typed in here. `priceFrom` is read from `destinations` in lib/content.ts (the site's existing
// destination data), or for a destination not listed there, from its "from" price in the site menu (`navigation`),
// so the section always shows the same price as the rest of the site.
import { destinations, navigation } from '@/lib/content';

export type TrendingRegion = 'south-east-asia' | 'east-asia' | 'south-asia' | 'middle-east';
export type BadgeIcon = 'flame' | 'star' | 'heart' | 'thumbs-up' | 'trending';

export type TrendingDestination = {
  name: string;
  region: TrendingRegion;
  /** URL-safe id, reserved for a future /destinations/[slug] page. */
  slug: string;
  /** Card photo in public/images/trending/ (900 × 1380, already cropped to the arch; credits in CREDITS.md there). */
  image: string;
  /** What the photo shows, for screen readers. */
  alt: string;
  priceFrom: number;
  /** Shortest package length, shown as e.g. "5N/6D". */
  nights: number;
  badge: string;
  badgeIcon: BadgeIcon;
  /** Position in the "Trending" tab (1 = first). Leave out to show the destination only under its region tab. */
  trendingRank?: number;
};

export const TRENDING_TABS: Array<{ id: 'trending' | TrendingRegion; label: string }> = [
  { id: 'trending', label: 'Trending' },
  { id: 'south-east-asia', label: 'South-East Asia' },
  { id: 'east-asia', label: 'East Asia' },
  { id: 'south-asia', label: 'South Asia' },
  { id: 'middle-east', label: 'Middle East' },
];

/** "from" price for a destination: lib/content.ts destinations first, then the menu. Fails the build if neither has one. */
function priceOf(name: string) {
  const d = destinations.find((x) => x.name === name);
  if (d) return d.from;
  const link = navigation.flatMap((n) => n.columns ?? []).flatMap((c) => c.links).find((l) => l.label === name && l.from !== undefined);
  if (link?.from !== undefined) return link.from;
  throw new Error(`No "from" price for ${name} in lib/content.ts (destinations or navigation)`);
}

type Entry = Omit<TrendingDestination, 'priceFrom'>;

const ENTRIES: Entry[] = [
  // Trending tab order: Thailand, Vietnam, Singapore, Malaysia, Bali, Dubai, then Japan, Maldives, Sri Lanka.
  { name: 'Thailand', region: 'south-east-asia', slug: 'thailand', image: '/images/trending/thailand.webp', alt: 'Longtail boats on a beach below limestone cliffs, Krabi, Thailand', nights: 5, badge: 'Popular Choice', badgeIcon: 'flame', trendingRank: 1 },
  { name: 'Vietnam', region: 'south-east-asia', slug: 'vietnam', image: '/images/trending/vietnam.webp', alt: 'Junk-style cruise boat among the limestone islands of Ha Long Bay, Vietnam', nights: 5, badge: 'Trending Now', badgeIcon: 'trending', trendingRank: 2 },
  { name: 'Singapore', region: 'south-east-asia', slug: 'singapore', image: '/images/trending/singapore.webp', alt: 'Marina Bay Sands and Gardens by the Bay lit up at dusk, Singapore', nights: 4, badge: 'Popular Choice', badgeIcon: 'flame', trendingRank: 3 },
  { name: 'Malaysia', region: 'south-east-asia', slug: 'malaysia', image: '/images/trending/malaysia.webp', alt: 'Petronas Twin Towers and their skybridge above the Kuala Lumpur skyline, Malaysia', nights: 4, badge: 'Best Seller', badgeIcon: 'star', trendingRank: 4 },
  { name: 'Bali', region: 'south-east-asia', slug: 'bali', image: '/images/trending/bali.webp', alt: 'Tegallalang rice terraces and palm trees, Bali, Indonesia', nights: 6, badge: 'Dream Destination', badgeIcon: 'heart', trendingRank: 5 },
  { name: 'Dubai', region: 'middle-east', slug: 'dubai', image: '/images/trending/dubai.webp', alt: 'Burj Khalifa and the Dubai skyline silhouetted at golden hour, UAE', nights: 4, badge: 'Top Rated', badgeIcon: 'thumbs-up', trendingRank: 6 },
  { name: 'Japan', region: 'east-asia', slug: 'japan', image: '/images/trending/japan.webp', alt: 'Chureito Pagoda and snow-capped Mount Fuji above cherry blossoms, Japan', nights: 6, badge: 'Best Seller', badgeIcon: 'star', trendingRank: 7 },
  { name: 'Maldives', region: 'south-asia', slug: 'maldives', image: '/images/trending/maldives.webp', alt: 'Overwater villa with a private pool above a turquoise lagoon, Maldives', nights: 4, badge: 'Dream Destination', badgeIcon: 'heart', trendingRank: 8 },
  { name: 'Sri Lanka', region: 'south-asia', slug: 'sri-lanka', image: '/images/trending/sri-lanka.webp', alt: 'Sigiriya rock fortress rising above green forest, Sri Lanka', nights: 6, badge: 'Trending Now', badgeIcon: 'trending', trendingRank: 9 },
  { name: 'South Korea', region: 'east-asia', slug: 'south-korea', image: '/images/trending/south-korea.webp', alt: 'Hyangwonjeong pavilion reflected in an autumn pond at Gyeongbokgung Palace, Seoul, South Korea', nights: 6, badge: 'Trending Now', badgeIcon: 'trending' },
  { name: 'Nepal', region: 'south-asia', slug: 'nepal', image: '/images/trending/nepal.webp', alt: 'Boudhanath Stupa and its prayer flags, Kathmandu, Nepal', nights: 5, badge: 'Top Rated', badgeIcon: 'thumbs-up' },
  { name: 'Bhutan', region: 'south-asia', slug: 'bhutan', image: '/images/trending/bhutan.webp', alt: "Paro Taktsang, the Tiger's Nest monastery, on a cliff face, Bhutan", nights: 6, badge: 'Dream Destination', badgeIcon: 'heart' },
  { name: 'Kerala', region: 'south-asia', slug: 'kerala', image: '/images/trending/kerala.webp', alt: 'Houseboat on a palm-lined backwater canal, Kerala, India', nights: 5, badge: 'Best Seller', badgeIcon: 'star' },
  { name: 'Kashmir', region: 'south-asia', slug: 'kashmir', image: '/images/trending/kashmir.webp', alt: 'Houseboats on Dal Lake below the mountains, Srinagar, Kashmir', nights: 5, badge: 'Popular Choice', badgeIcon: 'flame' },
  { name: 'Jordan', region: 'middle-east', slug: 'jordan', image: '/images/trending/jordan.webp', alt: 'Al-Khazneh, the Treasury, carved into rose-red rock at Petra, Jordan', nights: 6, badge: 'Top Rated', badgeIcon: 'thumbs-up' },
];

export const TRENDING: TrendingDestination[] = ENTRIES.map((e) => ({ ...e, priceFrom: priceOf(e.name) }));

/**
 * "Included" pills under the section heading, in this order. Set here by the business, not computed.
 * Note: the Maldives package in lib/content.ts doesn't list 'sightseeing' in its inclusions; add it there if it does.
 */
export const TRENDING_INCLUDED: string[] = ['Hotels', 'Sightseeing', 'Transfers'];

/** Where a card links. Swap to `/destinations/${d.slug}` once that route exists. */
export function trendingHref(d: TrendingDestination) {
  return `/tour-packages?q=${encodeURIComponent(d.name)}`;
}
