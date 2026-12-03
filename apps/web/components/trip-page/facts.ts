// Trip facts as words, from the trip's own data only (a fact the data doesn't hold returns null and its row is hidden).
import type { DestinationConfig, Meal, Package } from '@/data/destinations/types';
import { departuresText } from '@/components/destination/detail/DetailHero';
import { TIER_LABEL, TIER_STARS, tiersOf } from '@/lib/trips';

/** "5 nights / 6 days" */
export const durationText = (p: Package) => `${p.nights} ${p.nights === 1 ? 'night' : 'nights'} / ${p.days} ${p.days === 1 ? 'day' : 'days'}`;
/** "Phuket 3N → Krabi 2N" */
export const routeText = (p: Package) => (p.cities.length ? p.cities.map((c) => `${c.name} ${c.nights}N`).join(' → ') : null);
export { departuresText };
export const tripTypeText = (p: Package) =>
  p.tripType ? (p.groupSize ? `${p.tripType} · ${p.groupSize}` : p.tripType === 'Private' ? 'Private trip' : p.tripType) : null;
/** "Standard 3★ · Premium 4★ · Luxury 5★" */
export const hotelsText = (p: Package) => {
  const tiers = tiersOf(p);
  return tiers.length ? tiers.map((t) => `${TIER_LABEL[t]} ${TIER_STARS[t]}★`).join(' · ') : null;
};
const MEALS: Meal[] = ['Breakfast', 'Lunch', 'Dinner'];
/** Meals from the day-by-day plan ("5 breakfasts, 2 lunches"); without one, what the inclusions say. */
export function mealCounts(p: Package) {
  return MEALS.map((m) => ({ m, n: p.itinerary.filter((d) => d.meals.includes(m)).length })).filter((x) => x.n > 0)
    .map(({ m, n }) => `${n} ${m === 'Lunch' ? (n === 1 ? 'lunch' : 'lunches') : `${m.toLowerCase()}${n === 1 ? '' : 's'}`}`);
}
export function mealsText(p: Package) {
  const counts = mealCounts(p);
  if (counts.length) return counts.join(', ');
  return p.inclusions.meals ? 'As per the package' : null;
}
export const flightsText = (p: Package) => (p.flightsIncluded ? 'Included' : 'Not included (we can add them)');
export const visaText = (p: Package, config: DestinationConfig) => (p.inclusions.visa ? `${config.name} visa included` : 'Not included');
