/**
 * Trip page sections, in page order: the one place to rename or reorder the section tabs (components/trip/SectionNav).
 * A page passes only the sections it actually renders; `count` is optional and must come from real data
 * ("Itinerary (6 days)", "Reviews (128)"), never a placeholder.
 */
export type TripSectionId = 'overview' | 'itinerary' | 'inclusions' | 'hotels' | 'map' | 'reviews' | 'policies' | 'faqs';
export type TripSection = { id: TripSectionId; label: string; count?: string };

export const TRIP_SECTIONS: readonly TripSection[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'itinerary', label: 'Itinerary' },
  { id: 'inclusions', label: 'Inclusions' },
  { id: 'hotels', label: 'Hotels & prices' },
  { id: 'map', label: 'Map' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'policies', label: 'Policies' },
  { id: 'faqs', label: 'FAQs' },
];

/**
 * Older anchors that still point at a section (shared links, the hero's "See prices" button): a hash with one of these
 * activates that section's tab.
 */
export const SECTION_ALIASES: Readonly<Record<string, TripSectionId>> = { prices: 'hotels', info: 'policies', 'package-faq': 'faqs' };

/** The sections a page renders, in config order, with their counts. */
export function tripSections(present: Partial<Record<TripSectionId, true | { count?: string }>>): TripSection[] {
  return TRIP_SECTIONS.flatMap((s) => {
    const p = present[s.id];
    if (!p) return [];
    return [p === true || !p.count ? { id: s.id, label: s.label } : { id: s.id, label: s.label, count: p.count }];
  });
}
