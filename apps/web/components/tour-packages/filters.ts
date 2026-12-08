// The "Asia tour packages" page (/tour-packages): its trip list, the choices in the address, and the filtering and
// sorting. Pure, so the server (first render) and the browser (every change) give the same answer, and the tests
// can check it (tests/tour-packages.test.ts). Used only by this page.
import type { WishItem } from '@/lib/wishlist';

/** One trip card, built on the server from the catalogue (database or data files). Prices in rupees per person. */
export type ListingTrip = {
  slug: string;
  title: string;
  /** The card's name: the title without the destination prefix the label already shows ("Bali: …"). */
  name: string;
  destination: { slug: string; name: string };
  nights: number;
  /** "Phuket 3N → Krabi 2N" */
  route: string;
  cities: string[];
  /** The trip's real "from" price per person (lib/trips fromPrice). */
  price: number;
  href: string;
  image: { src: string; alt: string };
  /** Category slugs (the site's themes) this trip belongs to, and their names for search. */
  categories: string[];
  categoryNames: string[];
  /** Position in the catalogue: "Recommended" keeps this order. */
  order: number;
  /** The trip's own badge from the catalogue ("Best seller", "Trending", …); phones use it for "This week's top picks". */
  badge?: string;
  /** The trip as the wishlist stores it (the same id as every other heart on the site). */
  wish?: Omit<WishItem, 'savedAt'>;
};

/** The catalogue's badges that mark a trip as popular: the trips shown as "This week's top picks" on phones. */
export const TOP_PICK_BADGES: readonly string[] = ['Best seller', 'Most booked', 'Trending'];

/** "This week's top picks": the popular trips among the cards shown, in their order. */
export const topPicks = (results: ListingTrip[]): ListingTrip[] => results.filter((t) => !!t.badge && TOP_PICK_BADGES.includes(t.badge));

export type Category = { slug: string; name: string };

export const LENGTHS = [
  { id: '', label: 'Any length' },
  { id: 'short', label: 'Up to 5 nights' },
  { id: 'mid', label: '6 to 7 nights' },
  { id: 'long', label: '8 nights or more' },
] as const;

export const BUDGETS = [
  { id: '', label: 'Any budget' },
  { id: 'under-30k', label: 'Under ₹30,000' },
  { id: '30k-60k', label: '₹30,000 to ₹60,000' },
  { id: '60k-100k', label: '₹60,000 to ₹1,00,000' },
  { id: 'over-100k', label: 'Above ₹1,00,000' },
] as const;

export const SORTS = [
  { id: '', label: 'Recommended' },
  { id: 'price-asc', label: 'Price: low to high' },
  { id: 'price-desc', label: 'Price: high to low' },
  { id: 'shortest', label: 'Shortest first' },
  { id: 'longest', label: 'Longest first' },
] as const;

export type LengthId = (typeof LENGTHS)[number]['id'];
export type BudgetId = (typeof BUDGETS)[number]['id'];
export type SortId = (typeof SORTS)[number]['id'];

/** Everything the visitor chose. `max` is the older "under ₹X" address (/tour-packages?max=50000), still honoured. */
export type Choices = { q: string; destination: string; length: LengthId; budget: BudgetId; category: string; sort: SortId; max: number | null };

export const NO_CHOICES: Choices = { q: '', destination: '', length: '', budget: '', category: '', sort: '', max: null };

type Params = URLSearchParams | Record<string, string | string[] | undefined>;
const read = (p: Params, k: string): string => {
  const v = p instanceof URLSearchParams ? p.get(k) : ([] as (string | undefined)[]).concat(p[k])[0];
  return typeof v === 'string' ? v : '';
};
const oneOf = <T extends string>(list: readonly { id: T }[], v: string): T => (list.some((x) => x.id === v) ? (v as T) : ('' as T));

/** The choices from the page address. Anything unknown (a made-up destination, length, budget, category or sort) is
 *  ignored; the search text is capped and only ever used as plain text. */
export function parseChoices(p: Params, known: { destinations: string[]; categories: string[] }): Choices {
  const max = Number(read(p, 'max'));
  const destination = read(p, 'destination');
  const category = read(p, 'theme');
  return {
    q: read(p, 'q').slice(0, 80),
    destination: known.destinations.includes(destination) ? destination : '',
    length: oneOf(LENGTHS, read(p, 'length')),
    budget: oneOf(BUDGETS, read(p, 'budget')),
    category: known.categories.includes(category) ? category : '',
    sort: oneOf(SORTS, read(p, 'sort')),
    max: Number.isFinite(max) && max > 0 && max < 100_000_000 ? Math.floor(max) : null,
  };
}

/** The address for these choices (only what is set; the category keeps its old name "theme" so existing links work). */
export function toQuery(c: Choices): string {
  const q = new URLSearchParams();
  if (c.q.trim()) q.set('q', c.q.trim());
  if (c.destination) q.set('destination', c.destination);
  if (c.length) q.set('length', c.length);
  if (c.budget) q.set('budget', c.budget);
  if (c.category) q.set('theme', c.category);
  if (c.max) q.set('max', String(c.max));
  if (c.sort) q.set('sort', c.sort);
  return q.toString();
}

export const anyFilter = (c: Choices) => !!(c.q.trim() || c.destination || c.length || c.budget || c.category || c.max);

const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function matchesText(t: ListingTrip, q: string): boolean {
  const needle = fold(q.trim());
  if (!needle) return true;
  return [t.destination.name, t.title, ...t.cities, ...t.categoryNames].some((s) => fold(s).includes(needle));
}

function matchesLength(nights: number, l: LengthId): boolean {
  if (l === 'short') return nights <= 5;
  if (l === 'mid') return nights >= 6 && nights <= 7;
  if (l === 'long') return nights >= 8;
  return true;
}

function matchesBudget(price: number, b: BudgetId): boolean {
  if (b === 'under-30k') return price < 30_000;
  if (b === '30k-60k') return price >= 30_000 && price <= 60_000;
  if (b === '60k-100k') return price > 60_000 && price <= 100_000;
  if (b === 'over-100k') return price > 100_000;
  return true;
}

/** Every choice except the category (the category row shows only categories that still have trips). */
export function filterWithoutCategory(trips: ListingTrip[], c: Choices): ListingTrip[] {
  return trips.filter(
    (t) =>
      matchesText(t, c.q) &&
      (!c.destination || t.destination.slug === c.destination) &&
      matchesLength(t.nights, c.length) &&
      matchesBudget(t.price, c.budget) &&
      (!c.max || t.price <= c.max),
  );
}

export function sortTrips(trips: ListingTrip[], s: SortId): ListingTrip[] {
  const by = (f: (a: ListingTrip, b: ListingTrip) => number) => [...trips].sort((a, b) => f(a, b) || a.order - b.order);
  if (s === 'price-asc') return by((a, b) => a.price - b.price);
  if (s === 'price-desc') return by((a, b) => b.price - a.price);
  if (s === 'shortest') return by((a, b) => a.nights - b.nights);
  if (s === 'longest') return by((a, b) => b.nights - a.nights);
  return by(() => 0);
}

/** The cards to show, and the categories to offer, for these choices. */
export function applyChoices(trips: ListingTrip[], categories: Category[], c: Choices): { results: ListingTrip[]; categories: Category[] } {
  const base = filterWithoutCategory(trips, c);
  const results = sortTrips(c.category ? base.filter((t) => t.categories.includes(c.category)) : base, c.sort);
  const offered = categories.filter((cat) => cat.slug === c.category || base.some((t) => t.categories.includes(cat.slug)));
  return { results, categories: offered };
}
