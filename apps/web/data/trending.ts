// Homepage "Where travellers are heading" section (components/home/TrendingDestinations.tsx).
// To add a destination: add one entry to TRENDING below. If it's also in the Trending tab, give it a `trendingRank`.
// Prices are not typed in here. `priceFrom` is read from `destinations` in lib/content.ts (the site's existing
// destination data), so the section always shows the same "from" price as the rest of the homepage.
import { destinations } from '@/lib/content';

export type TrendingRegion = 'south-east-asia' | 'east-asia' | 'south-asia' | 'middle-east';
export type BadgeIcon = 'flame' | 'star' | 'heart' | 'thumbs-up' | 'trending';

export type TrendingDestination = {
  name: string;
  region: TrendingRegion;
  /** URL-safe id, reserved for a future /destinations/[slug] page. */
  slug: string;
  /** Photo key from data/images.json (alt text comes from lib/images.ts). */
  image: string;
  /** Optional CSS object-position for the photo inside the tall arch, e.g. '30% 50%'. */
  focus?: string;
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

/** "from" price for a destination in lib/content.ts. Fails the build if the name has no price there. */
function priceOf(name: string) {
  const d = destinations.find((x) => x.name === name);
  if (!d) throw new Error(`No "from" price for ${name} in lib/content.ts destinations`);
  return d.from;
}

type Entry = Omit<TrendingDestination, 'priceFrom'>;

const ENTRIES: Entry[] = [
  { name: 'Thailand', region: 'south-east-asia', slug: 'thailand', image: 'deal_thailand', focus: '72% 50%', nights: 5, badge: 'Popular Choice', badgeIcon: 'flame', trendingRank: 1 },
  { name: 'Japan', region: 'east-asia', slug: 'japan', image: 'deal_japan', nights: 6, badge: 'Best Seller', badgeIcon: 'star', trendingRank: 2 },
  { name: 'Bali', region: 'south-east-asia', slug: 'bali', image: 'deal_bali', nights: 6, badge: 'Dream Destination', badgeIcon: 'heart', trendingRank: 3 },
  { name: 'Dubai', region: 'middle-east', slug: 'dubai', image: 'dubai', nights: 4, badge: 'Top Rated', badgeIcon: 'thumbs-up', trendingRank: 4 },
  { name: 'Vietnam', region: 'south-east-asia', slug: 'vietnam', image: 'hero_vietnam', focus: '60% 50%', nights: 5, badge: 'Trending Now', badgeIcon: 'trending', trendingRank: 5 },
  { name: 'Maldives', region: 'south-asia', slug: 'maldives', image: 'maldives', nights: 4, badge: 'Dream Destination', badgeIcon: 'heart', trendingRank: 6 },
  { name: 'Singapore', region: 'south-east-asia', slug: 'singapore', image: 'singapore', nights: 4, badge: 'Popular Choice', badgeIcon: 'flame', trendingRank: 7 },
  { name: 'Sri Lanka', region: 'south-asia', slug: 'sri-lanka', image: 'srilanka', nights: 6, badge: 'Trending Now', badgeIcon: 'trending', trendingRank: 8 },
  { name: 'South Korea', region: 'east-asia', slug: 'south-korea', image: 'seoul', nights: 6, badge: 'Trending Now', badgeIcon: 'trending' },
  { name: 'Nepal', region: 'south-asia', slug: 'nepal', image: 'nepal', nights: 5, badge: 'Top Rated', badgeIcon: 'thumbs-up' },
  { name: 'Bhutan', region: 'south-asia', slug: 'bhutan', image: 'bhutan', nights: 6, badge: 'Dream Destination', badgeIcon: 'heart' },
  { name: 'Kerala', region: 'south-asia', slug: 'kerala', image: 'kerala', nights: 5, badge: 'Best Seller', badgeIcon: 'star' },
  { name: 'Kashmir', region: 'south-asia', slug: 'kashmir', image: 'kashmir', nights: 5, badge: 'Popular Choice', badgeIcon: 'flame' },
  { name: 'Jordan', region: 'middle-east', slug: 'jordan', image: 'jordan', nights: 6, badge: 'Top Rated', badgeIcon: 'thumbs-up' },
];

export const TRENDING: TrendingDestination[] = ENTRIES.map((e) => ({ ...e, priceFrom: priceOf(e.name) }));

/** Where a card links. Swap to `/destinations/${d.slug}` once that route exists. */
export function trendingHref(d: TrendingDestination) {
  return `/tour-packages?q=${encodeURIComponent(d.name)}`;
}
