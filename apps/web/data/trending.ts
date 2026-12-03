// Homepage "Where travellers are heading" section (components/home/TrendingDestinations.tsx).
// To add a destination: add one entry to TRENDING below. If it's also in the Trending tab, give it a `trendingRank`.
// Prices are not typed in here. `priceFrom` is read from `destinations` in lib/content.ts (the site's existing
// destination data), or for a destination not listed there, from its "from" price in the site menu (`navigation`),
// so the section always shows the same price as the rest of the site.
import { destinations, navigation } from '@/lib/content';
import { listingHref } from '@/lib/destination-links';
import type { NameFont } from '@/components/home/trending-name-fonts';

export type TrendingRegion = 'south-east-asia' | 'east-asia' | 'south-asia' | 'central-west-asia';
/**
 * Lettering for a card's destination name, matched to its landmark photo. Fonts: components/home/trending-name-fonts.ts.
 * Leave out to keep the default name style.
 */
export type NameStyle = {
  font: NameFont;
  /** Default white. */
  color?: string;
  /** Multiplies the default name size, for fonts that run wide or small. Default 1. */
  size?: number;
  weight?: number;
  letterSpacing?: string;
  uppercase?: boolean;
  /** 'dark': soft dark shadow (white and gold names). 'glow': subtle light glow (red or dark names). Default 'dark'. */
  shadow?: 'dark' | 'glow';
};

export type BadgeIcon = 'flame' | 'star' | 'heart' | 'thumbs-up' | 'trending';

export type TrendingDestination = {
  name: string;
  region: TrendingRegion;
  /** URL-safe id, reserved for a future /destinations/[slug] page. */
  slug: string;
  /**
   * Card photo. The owner's enhanced portrait photos (public/, 1080 × 1440, the country name printed at the top) for
   * the destinations that have one; otherwise a photo in public/images/trending/ (900 × 1380; credits in CREDITS.md there).
   */
  image: string;
  /** The card's photo before the owner's enhanced one. Not shown anywhere: kept on purpose, owner's request. */
  previousImage?: string;
  /** What the photo shows, for screen readers. */
  alt: string;
  priceFrom: number;
  /** Shortest package length, shown as e.g. "5N/6D". Left out for a destination with no trips yet. */
  nights?: number;
  badge: string;
  badgeIcon: BadgeIcon;
  /** Position in the "Trending" tab (1 = first). Leave out to show the destination only under its region tab. */
  trendingRank?: number;
  nameStyle?: NameStyle;
  /**
   * Where the name lettered in the photo is centred, as a share of the image's height (measured in the file: the top and
   * bottom of the letters, halved). The card moves and, if needed, zooms its photo so every name's centre sits on one
   * line across the row (NAME_LINE in components/home/TrendingDestinations.tsx). A new photo needs only this number.
   */
  nameCentre?: number;
  /** The photo already has the destination name lettered on it, so the card's own name is kept for screen readers only. */
  titleInImage?: boolean;
};

export const TRENDING_TABS: Array<{ id: 'trending' | TrendingRegion; label: string }> = [
  { id: 'trending', label: 'Trending' },
  { id: 'south-east-asia', label: 'South-East Asia' },
  { id: 'east-asia', label: 'East Asia' },
  { id: 'south-asia', label: 'South Asia' },
  // Named like the site menu's column (lib/content.ts navigation): Dubai, Uzbekistan and Turkey. Was 'Middle East'.
  { id: 'central-west-asia', label: 'Central & West Asia' },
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
  // Trending tab order: Thailand, Vietnam, Bali, Dubai, Maldives, Singapore, then Japan, Malaysia, Sri Lanka.
  { name: 'Thailand', region: 'south-east-asia', slug: 'thailand', image: '/thailand enhance.jpg', previousImage: '/images/trending/thailand-poster.webp', alt: 'Aerial view of limestone cliffs and a white-sand beach on a turquoise bay, Railay, Krabi, Thailand', nights: 5, badge: 'Popular Choice', badgeIcon: 'flame', trendingRank: 1, nameStyle: { font: 'chonburi', color: '#C9962B', uppercase: true }, titleInImage: true, nameCentre: 0.1868 },
  { name: 'Vietnam', region: 'south-east-asia', slug: 'vietnam', image: '/veitnam enhance.jpg', previousImage: '/images/trending/vietnam-poster.webp', alt: 'The Golden Bridge held up by two giant stone hands, Ba Na Hills, Da Nang, Vietnam', nights: 5, badge: 'Trending Now', badgeIcon: 'trending', trendingRank: 2, nameStyle: { font: 'lobster' }, titleInImage: true, nameCentre: 0.1417 },
  { name: 'Bali', region: 'south-east-asia', slug: 'bali', image: '/bali enhance.jpg', previousImage: '/images/trending/bali-poster.webp', alt: 'Pura Ulun Danu Bratan temple on Lake Bratan behind a bed of pink flowers, Bali, Indonesia', nights: 6, badge: 'Dream Destination', badgeIcon: 'heart', trendingRank: 3, nameStyle: { font: 'kaushan', size: 1.25 }, titleInImage: true, nameCentre: 0.1611 },
  { name: 'Dubai', region: 'central-west-asia', slug: 'dubai', image: '/dubai enhance.jpg', previousImage: '/images/trending/dubai-poster.webp', alt: 'Burj Khalifa rising above the downtown towers, Dubai, UAE', nights: 4, badge: 'Top Rated', badgeIcon: 'thumbs-up', trendingRank: 4, nameStyle: { font: 'reemKufi', color: '#C9A24B', weight: 700, uppercase: true, letterSpacing: '0.06em' }, titleInImage: true, nameCentre: 0.1524 },
  { name: 'Maldives', region: 'south-asia', slug: 'maldives', image: '/maldives enhance.jpg', previousImage: '/images/trending/maldives-poster.webp', alt: 'Aerial view of a resort island with tented overwater pavilions, a jetty and moored boats in a turquoise lagoon, Maldives', nights: 4, badge: 'Dream Destination', badgeIcon: 'heart', trendingRank: 5, nameStyle: { font: 'pacifico' }, titleInImage: true, nameCentre: 0.1247 },
  { name: 'Singapore', region: 'south-east-asia', slug: 'singapore', image: '/singapore enhance.jpg', previousImage: '/images/trending/singapore-poster.webp', alt: 'The Merlion statue in front of the downtown skyline, Singapore', nights: 4, badge: 'Popular Choice', badgeIcon: 'flame', trendingRank: 6, nameStyle: { font: 'bebas', letterSpacing: '0.08em' }, titleInImage: true, nameCentre: 0.1642 },
  { name: 'Japan', region: 'east-asia', slug: 'japan', image: '/japan enhance.jpg', previousImage: '/images/trending/japan-poster.webp', alt: 'Red five-storey pagoda against a clear blue sky, Japan', nights: 6, badge: 'Best Seller', badgeIcon: 'star', trendingRank: 7, nameStyle: { font: 'shojumaru', color: '#C8322A', uppercase: true, shadow: 'glow' }, titleInImage: true, nameCentre: 0.1632 },
  { name: 'Malaysia', region: 'south-east-asia', slug: 'malaysia', image: '/malaysia enhance.jpg', previousImage: '/images/trending/malaysia-poster.webp', alt: 'Dragon boats on the Sarawak River in front of the State Legislative Assembly building, Kuching, Malaysia', nights: 4, badge: 'Best Seller', badgeIcon: 'star', trendingRank: 8, nameStyle: { font: 'righteous', uppercase: true }, titleInImage: true, nameCentre: 0.1556 },
  { name: 'Sri Lanka', region: 'south-asia', slug: 'sri-lanka', image: '/sri lanka enhance.jpg', previousImage: '/images/trending/sri-lanka-poster.webp', alt: 'Aerial view of Sigiriya rock fortress and its water gardens above green forest, Sri Lanka', nights: 6, badge: 'Trending Now', badgeIcon: 'trending', trendingRank: 9, nameStyle: { font: 'cinzel', weight: 700, uppercase: true }, titleInImage: true, nameCentre: 0.1444 },
  { name: 'South Korea', region: 'east-asia', slug: 'south-korea', image: '/optimized/SOUTH%20KOREA.jpg.jpeg', previousImage: '/images/trending/south-korea.webp', alt: 'South Korea tours', nights: 6, badge: 'Trending Now', badgeIcon: 'trending', nameStyle: { font: 'blackHan', uppercase: true }, titleInImage: true, nameCentre: 0.1774 },
  { name: 'Nepal', region: 'south-asia', slug: 'nepal', image: '/optimized/Artboard%201.jpg.jpeg', previousImage: '/images/trending/nepal.webp', alt: 'Nepal tours', nights: 5, badge: 'Top Rated', badgeIcon: 'thumbs-up', nameStyle: { font: 'rozha' }, titleInImage: true, nameCentre: 0.1281 },
  { name: 'Bhutan', region: 'south-asia', slug: 'bhutan', image: '/BHUTAN.jpg%20(1).jpeg', previousImage: '/images/trending/bhutan.webp', alt: 'Bhutan tours', nights: 6, badge: 'Dream Destination', badgeIcon: 'heart', nameStyle: { font: 'cinzelDeco', weight: 700 }, titleInImage: true, nameCentre: 0.1427 },
  { name: 'Kerala', region: 'south-asia', slug: 'kerala', image: '/optimized/kerala.jpg.jpeg', previousImage: '/images/trending/kerala.webp', alt: 'Kerala tours', nights: 5, badge: 'Best Seller', badgeIcon: 'star', titleInImage: true, nameCentre: 0.1688 },
  { name: 'Kashmir', region: 'south-asia', slug: 'kashmir', image: '/KASHMIR.jpg%20(1).jpeg', previousImage: '/images/trending/kashmir.webp', alt: 'Kashmir tours', nights: 5, badge: 'Popular Choice', badgeIcon: 'flame', titleInImage: true, nameCentre: 0.1358 },
  // The site menu's other countries (lib/content.ts navigation), each under its region. Their photos are the portrait
  // crops already used on their own pages (public/images/destinations/<slug>/hero-mobile.webp, 1200 × 1500); prices come
  // from the menu. Cambodia and Turkey have no trips yet, so no `nights`.
  { name: 'Cambodia', region: 'south-east-asia', slug: 'cambodia', image: '/optimized/CAMBODIA.jpg.jpeg', previousImage: '/images/destinations/cambodia/hero-mobile.webp', alt: 'Cambodia tours', badge: 'Dream Destination', badgeIcon: 'heart', titleInImage: true, nameCentre: 0.1198 },
  { name: 'Uzbekistan', region: 'central-west-asia', slug: 'uzbekistan', image: '/optimized/Uzbekistan.jpg.jpeg', previousImage: '/images/destinations/uzbekistan/hero-mobile.webp', alt: 'Uzbekistan tours', nights: 7, badge: 'Dream Destination', badgeIcon: 'heart', titleInImage: true, nameCentre: 0.1455 },
  { name: 'Turkey', region: 'central-west-asia', slug: 'turkey', image: '/turkey.jpg%20(1).jpeg', previousImage: '/images/destinations/turkey/hero-mobile.webp', alt: 'Turkey tours', badge: 'Trending Now', badgeIcon: 'trending', titleInImage: true, nameCentre: 0.1337 },
  // Removed with Jordan's menu link (owner's request); kept so it can come back in one line:
  // { name: 'Jordan', region: 'central-west-asia', slug: 'jordan', image: '/images/trending/jordan.webp', alt: 'Al-Khazneh, the Treasury, carved into rose-red rock at Petra, Jordan', nights: 6, badge: 'Top Rated', badgeIcon: 'thumbs-up' },
];

export const TRENDING: TrendingDestination[] = ENTRIES.map((e) => ({ ...e, priceFrom: priceOf(e.name) }));

/**
 * "Included" pills under the section heading, in this order. Set here by the business, not computed.
 * Note: the Maldives package in lib/content.ts doesn't list 'sightseeing' in its inclusions; add it there if it does.
 */
export const TRENDING_INCLUDED: string[] = ['Hotels', 'Sightseeing', 'Transfers'];

/** Where a card links. Swap to `/destinations/${d.slug}` once that route exists. */
export function trendingHref(d: TrendingDestination) {
  return listingHref(d.name);
}
