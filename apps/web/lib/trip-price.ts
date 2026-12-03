// The one price calculation for a trip: the trip page's price calculator, its booking card, the booking flow's summary
// and the server (the booking request's total) all call quoteTrip(). Its rules are the price calculator's, moved here
// unchanged (components/destination/detail/HotelsPrices.tsx used to hold them):
//   - the chosen tier's per-person prices (lib/trips pricesOf);
//   - a fixed departure date can carry its own twin price for the default tier; every price moves by that ratio;
//   - adults pay the rate of the room type (twin, triple or single; twin when the tier has no such rate);
//   - children pay the "child with bed" or "child without bed" rate; without that rate their price is on request;
//   - the saving line shows the trip's real discount (discountPct) on the adult and child prices;
//   - GST (the destination's gstRate) is added only when the trip's prices are quoted with taxes "extra".
// The booking flow's extras: each ticked add-on adds its own per-person "from" price for every traveller (adults and
// children); an add-on without a price is "on request" and adds nothing. Extras are part of the subtotal GST applies to.
import type { Package, RoomType, Tier } from '@/data/destinations/types';
import { beforeDiscount, packageHref, pricesOf, tiersOf } from './trips';

export type TripChoices = {
  /** Travel date (YYYY-MM-DD), '' until chosen. */
  date: string;
  tier: Tier;
  room: RoomType;
  adults: number;
  children: number;
  /** Children need an extra bed ("child with bed" rate). */
  childBed: boolean;
  /** Titles of the ticked add-ons. */
  addOns: string[];
};

export const ROOM_LABEL: Record<RoomType, string> = { twin: 'Twin sharing', triple: 'Triple sharing', single: 'Single room' };
export const ROOM_SHORT: Record<RoomType, string> = { twin: 'Twin', triple: 'Triple', single: 'Single' };
const ROOMS: RoomType[] = ['twin', 'triple', 'single'];
export const ADULTS = { min: 1, max: 20 } as const;
export const CHILDREN = { min: 0, max: 10 } as const;

export const todayIso = () => new Date().toISOString().slice(0, 10);

/** Room types the tier has a price for (twin always). */
export function roomTypesOf(pkg: Package, tier: Tier): RoomType[] {
  const p = pricesOf(pkg, tier);
  return ROOMS.filter((r) => r === 'twin' || p[r]);
}

/** Dates the trip can depart on: the upcoming fixed dates, or null for daily departures (any date from today). */
export function departureDates(pkg: Package, today = todayIso()): string[] | null {
  return pkg.departures?.kind === 'fixed' ? pkg.departures.dates.filter((d) => d >= today) : null;
}

export function defaultChoices(pkg: Package): TripChoices {
  const tiers = tiersOf(pkg);
  return {
    date: departureDates(pkg)?.[0] ?? '',
    tier: tiers.includes(pkg.defaultTier) || !tiers.length ? pkg.defaultTier : tiers[0]!,
    room: 'twin',
    adults: 2,
    children: 0,
    childBed: true,
    addOns: [],
  };
}

/** Choices made valid for this trip (unknown tier, room, add-on or date dropped; counts kept within limits). */
export function normaliseChoices(pkg: Package, c: Partial<TripChoices>): TripChoices {
  const d = defaultChoices(pkg);
  const tiers = tiersOf(pkg);
  const tier = c.tier && tiers.includes(c.tier) ? c.tier : d.tier;
  const room = c.room && roomTypesOf(pkg, tier).includes(c.room) ? c.room : 'twin';
  const int = (v: unknown, min: number, max: number, fb: number) => (Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v as number))) : fb);
  const dates = departureDates(pkg);
  const date = c.date && /^\d{4}-\d{2}-\d{2}$/.test(c.date) && (dates ? dates.includes(c.date) : c.date >= todayIso()) ? c.date : d.date;
  const titles = new Set(pkg.addOns.map((a) => a.title));
  return {
    date,
    tier,
    room,
    adults: int(c.adults, ADULTS.min, ADULTS.max, d.adults),
    children: int(c.children, CHILDREN.min, CHILDREN.max, d.children),
    childBed: c.childBed ?? d.childBed,
    addOns: [...new Set((c.addOns ?? []).filter((t) => titles.has(t)))],
  };
}

export type TripQuote = {
  roomType: RoomType;
  /** Per adult, per child (null: the tier has no child rate, price on request). */
  adult: number;
  child: number | null;
  base: number;
  kids: number;
  extras: { title: string; pp: number | null; amount: number }[];
  extrasTotal: number;
  subtotal: number;
  saved: number;
  taxes: number;
  gstPct: number;
  total: number;
};

/** The price of a trip for these choices (see the rules at the top of this file). */
export function quoteTrip(pkg: Package, gstRate: number, choices: Partial<TripChoices>): TripQuote {
  const c = normaliseChoices(pkg, choices);
  const prices = pricesOf(pkg, c.tier);
  const roomType = c.room;
  // A fixed departure can carry its own price (for the default tier); other tiers move by the same ratio.
  const fixed = pkg.departures?.kind === 'fixed' ? pkg.departures : null;
  const datePrice = fixed?.prices?.[c.date];
  const ratio = datePrice ? datePrice / pricesOf(pkg, pkg.defaultTier).twin : 1;
  const adult = Math.round((prices[roomType] ?? prices.twin) * ratio);
  const childRate = c.childBed ? prices.childWithBed : prices.childNoBed;
  const child = childRate ? Math.round(childRate * ratio) : null;
  const base = adult * c.adults;
  const kids = child !== null ? child * c.children : 0;
  const people = c.adults + c.children;
  const extras = pkg.addOns
    .filter((a) => c.addOns.includes(a.title))
    .map((a) => ({ title: a.title, pp: a.fromPrice ?? null, amount: a.fromPrice ? a.fromPrice * people : 0 }));
  const extrasTotal = extras.reduce((n, x) => n + x.amount, 0);
  const subtotal = base + kids + extrasTotal;
  const saved = pkg.discountPct
    ? (beforeDiscount(adult, pkg.discountPct) - adult) * c.adults + (child !== null ? (beforeDiscount(child, pkg.discountPct) - child) * c.children : 0)
    : 0;
  const taxes = pkg.taxes === 'extra' ? Math.round(subtotal * gstRate) : 0;
  return { roomType, adult, child, base, kids, extras, extrasTotal, subtotal, saved, taxes, gstPct: Math.round(gstRate * 100), total: subtotal + taxes };
}

/** Rooms for the adults in the chosen room type (children share their parents' rooms). */
export function roomsFor(adults: number, room: RoomType) {
  return room === 'single' ? adults : Math.ceil(adults / (room === 'triple' ? 3 : 2));
}

// ── URL form of the choices (the booking flow keeps them in its query, so refresh and Back keep them) ──
export function choicesToQuery(c: TripChoices): string {
  const q = new URLSearchParams();
  if (c.date) q.set('date', c.date);
  q.set('tier', c.tier);
  q.set('room', c.room);
  q.set('adults', String(c.adults));
  q.set('children', String(c.children));
  if (c.children > 0) q.set('bed', c.childBed ? '1' : '0');
  if (c.addOns.length) q.set('extras', c.addOns.join('|'));
  return q.toString();
}

export function choicesFromQuery(pkg: Package, q: URLSearchParams | Record<string, string | string[] | undefined>): TripChoices {
  const get = (k: string) => (q instanceof URLSearchParams ? q.get(k) ?? undefined : ([] as (string | undefined)[]).concat(q[k])[0]);
  const num = (k: string) => (get(k) !== undefined ? Number(get(k)) : undefined);
  return normaliseChoices(pkg, {
    date: get('date'),
    tier: get('tier') as Tier | undefined,
    room: get('room') as RoomType | undefined,
    adults: num('adults'),
    children: num('children'),
    childBed: get('bed') === undefined ? undefined : get('bed') === '1',
    addOns: get('extras')?.split('|').filter(Boolean),
  });
}

/** The booking flow for this trip, opened with these choices. */
export const bookHref = (pkg: Package, c: TripChoices) => `${packageHref(pkg)}/book?${choicesToQuery(c)}`;

// ── Dates ──
const asDate = (iso: string) => new Date(`${iso}T00:00:00`);
/** "Sat, 16 Jan 2027" */
export const fmtLongDate = (iso: string) => asDate(iso).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
/** The trip's last day (travel date + nights). */
export function endDate(iso: string, nights: number) {
  const d = asDate(iso);
  d.setDate(d.getDate() + nights);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
