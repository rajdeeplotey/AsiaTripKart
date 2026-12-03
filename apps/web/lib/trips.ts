// Destination pages: price formatting, filtering, sorting and the URL query format, for any destination's package
// list. Shared by the server pages (initial render, JSON-LD) and the client results, so a shared link renders the
// same results on both. Thailand-bound shortcuts for older callers are in lib/thailand.ts.
import { STYLE_LABELS } from '@/data/destinations/styles';
import type { City, ImageMeta, Package, Tier, TierPrices, TripStyle, TripType } from '@/data/destinations/types';

const INR = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
/** "₹24,999" */
export const inr = (n: number) => `₹${INR.format(Math.round(n))}`;

export const TIER_ORDER: Tier[] = ['standard', 'premium', 'luxury'];
export const TIER_LABEL: Record<Tier, string> = { standard: 'Standard', premium: 'Premium', luxury: 'Luxury' };
export const TIER_STARS: Record<Tier, 3 | 4 | 5> = { standard: 3, premium: 4, luxury: 5 };

export const tiersOf = (p: Package) => TIER_ORDER.filter((t) => p.pricesByTier[t]);
/** The tier's prices; a package without tier prices has only its `price` (twin sharing). */
export const pricesOf = (p: Package, tier: Tier = p.defaultTier): TierPrices =>
  p.pricesByTier[tier] ?? p.pricesByTier[tiersOf(p)[0]!] ?? { twin: p.price ?? 0 };

/** Lowest per-person twin-sharing price across the package's tiers (or its single `price`). */
export const fromPrice = (p: Package) => {
  const tiers = tiersOf(p);
  return tiers.length ? Math.min(...tiers.map((t) => p.pricesByTier[t]!.twin)) : p.price ?? 0;
};
/** Price before the (real) discount, rounded to ₹100. Only meaningful when `discountPct` is set. */
export const beforeDiscount = (price: number, pct: number) => Math.round(price / (1 - pct / 100) / 100) * 100 - 1;
/** The struck-through price shown next to a package price: the data's own pre-discount price when it has one. */
export const wasPrice = (p: Package, price: number) =>
  p.compareAt && price === fromPrice(p) ? p.compareAt : beforeDiscount(price, p.discountPct ?? 0);

export const durationLabel = (p: Package) => `${p.nights}N / ${p.days}D`;
export const lowestPrice = (list: Package[]) => (list.length ? Math.min(...list.map(fromPrice)) : 0);

/** "2N Bangkok · 2N Pattaya · 1N Phuket" plus the cities beyond `max` for a "+2" tooltip. */
export function routeParts(p: Package, max = 3) {
  const all = p.cities.map((c) => `${c.nights}N ${c.name}`);
  return { shown: all.slice(0, max), extra: all.slice(max) };
}

// ── Filters ─────────────────────────────────────────────────────────────────────────────────────────────────
export const DURATIONS = [
  { id: '3-4', label: '3–4 nights', test: (n: number) => n >= 3 && n <= 4 },
  { id: '5-6', label: '5–6 nights', test: (n: number) => n >= 5 && n <= 6 },
  { id: '7-9', label: '7–9 nights', test: (n: number) => n >= 7 && n <= 9 },
  { id: '10+', label: '10+ nights', test: (n: number) => n >= 10 },
] as const;
export const TRIP_TYPES: TripType[] = ['Group', 'Private', 'Customisable'];
export const INCLUSION_FILTERS = [
  { id: 'visa', label: 'Visa' },
  { id: 'meals', label: 'Meals' },
  { id: 'tourManager', label: 'Tour manager' },
] as const;
export const SORTS = [
  { id: 'recommended', label: 'Recommended' },
  { id: 'price-asc', label: 'Price: low to high' },
  { id: 'price-desc', label: 'Price: high to low' },
  { id: 'duration', label: 'Duration: short to long' },
  { id: 'popular', label: 'Most popular' },
] as const;
export type SortId = (typeof SORTS)[number]['id'];
export const ALL_STYLES = Object.keys(STYLE_LABELS) as TripStyle[];

export type Filters = {
  q: string;
  style: TripStyle | null;
  cities: City[];
  dur: string[];
  min: number | null;
  max: number | null;
  type: TripType[];
  stars: number[];
  incl: string[];
  sort: SortId;
  view: 'grid' | 'list';
};

export const EMPTY_FILTERS: Filters = { q: '', style: null, cities: [], dur: [], min: null, max: null, type: [], stars: [], incl: [], sort: 'recommended', view: 'grid' };

type Raw = Record<string, string | string[] | undefined>;
const list = (v: string | string[] | undefined) => (Array.isArray(v) ? v.join(',') : v ?? '').split(',').map((s) => s.trim()).filter(Boolean);
const num = (v: string | string[] | undefined) => { const n = Number(Array.isArray(v) ? v[0] : v); return Number.isFinite(n) && n > 0 ? n : null; };

/** URL query → filters for a destination's packages. Unknown values are dropped, so a hand-edited URL can't break the page. */
export function parseFilters(raw: Raw, all: Package[]): Filters {
  const allCities = new Set(all.flatMap((p) => p.cities.map((c) => c.name)));
  const style = list(raw.style)[0] as TripStyle | undefined;
  const sort = list(raw.sort)[0] as SortId | undefined;
  return {
    q: (Array.isArray(raw.q) ? raw.q[0] : raw.q)?.slice(0, 80) ?? '',
    style: style && ALL_STYLES.includes(style) ? style : null,
    cities: list(raw.city).filter((c) => allCities.has(c)),
    dur: list(raw.dur).filter((d) => DURATIONS.some((x) => x.id === d)),
    min: num(raw.min),
    max: num(raw.max),
    type: list(raw.type).filter((t): t is TripType => TRIP_TYPES.includes(t as TripType)),
    stars: list(raw.stars).map(Number).filter((s) => s === 3 || s === 4 || s === 5),
    incl: list(raw.incl).filter((i) => INCLUSION_FILTERS.some((x) => x.id === i)),
    sort: sort && SORTS.some((s) => s.id === sort) ? sort : 'recommended',
    view: list(raw.view)[0] === 'list' ? 'list' : 'grid',
  };
}

/** Filters → URL query string (only non-default values, stable order). */
export function serializeFilters(f: Filters) {
  const p = new URLSearchParams();
  if (f.q) p.set('q', f.q);
  if (f.style) p.set('style', f.style);
  if (f.cities.length) p.set('city', f.cities.join(','));
  if (f.dur.length) p.set('dur', f.dur.join(','));
  if (f.min) p.set('min', String(f.min));
  if (f.max) p.set('max', String(f.max));
  if (f.type.length) p.set('type', f.type.join(','));
  if (f.stars.length) p.set('stars', f.stars.join(','));
  if (f.incl.length) p.set('incl', f.incl.join(','));
  if (f.sort !== 'recommended') p.set('sort', f.sort);
  if (f.view !== 'grid') p.set('view', f.view);
  return p.toString();
}

/** Free-text match: title, cities, styles, category, description. */
export function matchesText(p: Package, q: string) {
  const needle = q.trim().toLowerCase();
  if (!needle) return true;
  const hay = [p.title, p.category, p.description ?? '', ...p.cities.map((c) => c.name), ...p.styles.map((s) => STYLE_LABELS[s]), p.tripType ?? ''].join(' ').toLowerCase();
  return needle.split(/\s*\+\s*|\s+/).filter(Boolean).every((w) => hay.includes(w));
}

/** Everything except the quick-access chip, so the chip counts show what each chip would give. */
function passesBase(p: Package, f: Filters) {
  const price = fromPrice(p);
  return (
    matchesText(p, f.q) &&
    (!f.cities.length || f.cities.every((c) => p.cities.some((x) => x.name === c))) &&
    (!f.dur.length || f.dur.some((d) => DURATIONS.find((x) => x.id === d)!.test(p.nights))) &&
    (!f.min || price >= f.min) &&
    (!f.max || price <= f.max) &&
    (!f.type.length || (!!p.tripType && f.type.includes(p.tripType))) &&
    (!f.stars.length || f.stars.some((s) => tiersOf(p).some((t) => TIER_STARS[t] === s))) &&
    (!f.incl.length || f.incl.every((i) => p.inclusions[i as keyof Package['inclusions']]))
  );
}

export function filterPackages(f: Filters, all: Package[]) {
  const out = all.filter((p) => passesBase(p, f) && (!f.style || p.styles.includes(f.style)));
  const by: Record<SortId, (a: Package, b: Package) => number> = {
    recommended: (a, b) => a.popularity - b.popularity,
    popular: (a, b) => a.popularity - b.popularity,
    'price-asc': (a, b) => fromPrice(a) - fromPrice(b),
    'price-desc': (a, b) => fromPrice(b) - fromPrice(a),
    duration: (a, b) => a.nights - b.nights || fromPrice(a) - fromPrice(b),
  };
  return out.sort(by[f.sort]);
}

/** Counts for the quick-access chips under the other active filters. */
export function styleCounts(f: Filters, all: Package[]) {
  const base = all.filter((p) => passesBase(p, f));
  const counts = Object.fromEntries(ALL_STYLES.map((s) => [s, base.filter((p) => p.styles.includes(s)).length])) as Record<TripStyle, number>;
  return { all: base.length, ...counts };
}

/** How many packages stay at least one night in each city (map tooltips, filter options). */
export function cityCounts(all: Package[]) {
  const out = {} as Record<City, number>;
  for (const p of all) for (const c of p.cities) out[c.name] = (out[c.name] ?? 0) + 1;
  return out;
}

export const activeFilterCount = (f: Filters) =>
  (f.style ? 1 : 0) + f.cities.length + f.dur.length + (f.min || f.max ? 1 : 0) + f.type.length + f.stars.length + f.incl.length;

export const priceBounds = (all: Package[]) => {
  const prices = all.length ? all.map(fromPrice) : [0];
  return { min: Math.floor(Math.min(...prices) / 5000) * 5000, max: Math.ceil(Math.max(...prices) / 5000) * 5000 };
};

export const destinationHref = (slug: string) => `/destinations/${slug}`;
export const packageHref = (p: Package) => `${destinationHref(p.destination ?? 'thailand')}/${p.slug}`;

/** Wishlist snapshot of a destination package (lib/wishlist.ts). Thailand's ids stay "th:<slug>". */
export function wishFromPackage(p: Package, image: ImageMeta, country: string) {
  return {
    id: p.wishId ?? (p.destination && p.destination !== 'thailand' ? `dest:${p.destination}:${p.slug}` : `th:${p.slug}`),
    slug: p.slug,
    country,
    title: p.title,
    image: image.src,
    imageAlt: image.alt,
    nights: p.nights,
    days: p.days,
    cities: p.cities.map((c) => c.name),
    priceFrom: fromPrice(p),
    badge: p.badge,
    href: packageHref(p),
  };
}
