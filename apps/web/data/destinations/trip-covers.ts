import type { Package } from './types';

/**
 * Every trip's cover photo and its focus, in one place (applied to the trips in lib/destinations.ts getDestination).
 * coverImage: one of the trip's own photos (its image key) or a public file with its alt text; coverPosition: the focus
 * (CSS object-position) on desktop and below 760px, set by looking at the cover at 1440 and 390 wide.
 * The owner can replace any cover without code: a photo named <trip slug>.jpg/.jpeg/.png/.webp in public/trip covers/
 * wins over this table (lib/trip-cover-files.ts; guide: docs/trip-covers.md).
 */
export const TRIP_COVERS: Record<string, Pick<Package, 'coverImage' | 'coverPosition'>> = {
  // Thailand
  'bangkok-pattaya-classic': { coverImage: 'pattaya-aerial', coverPosition: { desktop: '50% 62%', phone: '50% 65%' } },
  // The owner's approved cover (public/thailand phiphi.jpg, 5760 × 3840; credits: data/images.json trip_phuket_krabi_phiphi).
  'phuket-krabi-escape': { coverImage: { src: '/optimized/thailand phiphi.jpg', alt: 'Phi Phi Don viewpoint, Thailand' }, coverPosition: { desktop: '50% 62%', phone: '50% 75%' } },
  'phuket-phi-phi-honeymoon': { coverImage: 'maya-bay-beach', coverPosition: { desktop: '50% 60%', phone: '50% 60%' } },
  // Main photo (doi-suthep) shows seated Buddha statues and the next one (white-temple) naga figures: the third photo.
  'bangkok-chiang-mai-culture': { coverImage: 'elephants-chiang-mai', coverPosition: { desktop: '50% 58%', phone: '50% 70%' } },
  'thailand-family-fun': { coverImage: 'pattaya-beach', coverPosition: { desktop: '50% 52%', phone: '50% 50%' } },
  'thailand-grand-group-tour': { coverImage: 'grand-palace-hall', coverPosition: { desktop: '50% 26%', phone: '50% 25%' } },
  'koh-samui-luxury-retreat': { coverImage: 'koh-samui-beach', coverPosition: { desktop: '50% 73%', phone: '50% 83%' } },
  'bangkok-pattaya-budget-4n': { coverImage: 'pattaya-viewpoint', coverPosition: { desktop: '50% 65%', phone: '50% 90%' } },
  'songkran-bangkok-chiang-mai': { coverImage: 'songkran', coverPosition: { desktop: '50% 50%', phone: '50% 50%' } },
  'andaman-island-hopper': { coverImage: 'phi-phi-ley-cliffs', coverPosition: { desktop: '50% 45%', phone: '50% 45%' } },
  // Vietnam
  'vietnam-hanoi-halong-hoian': { coverImage: 'mosaic-2', coverPosition: { desktop: '50% 45%', phone: '50% 45%' } },
  // Dubai
  'dubai-city-desert-getaway': { coverImage: 'mosaic-2', coverPosition: { desktop: '50% 52%', phone: '50% 52%' } },
  // Bali
  'bali-ubud-seminyak-escape': { coverImage: 'mosaic-1', coverPosition: { desktop: '50% 65%', phone: '50% 65%' } },
  // Maldives
  'maldives-water-villa-retreat': { coverImage: 'mosaic-1', coverPosition: { desktop: '50% 55%', phone: '50% 55%' } },
  // Uzbekistan
  'silk-road-samarkand-bukhara': { coverImage: 'mosaic-1', coverPosition: { desktop: '50% 35%', phone: '50% 35%' } },
  // Sri Lanka
  'sri-lanka-hill-country-coast': { coverImage: 'mosaic-1', coverPosition: { desktop: '50% 35%', phone: '50% 35%' } },
  // Japan
  'japan-cherry-blossom-trail': { coverImage: 'mosaic-2', coverPosition: { desktop: '50% 65%', phone: '50% 65%' } },
  // Nepal
  'nepal-kathmandu-pokhara': { coverImage: 'mosaic-2', coverPosition: { desktop: '50% 40%', phone: '50% 40%' } },
  // Bhutan
  'bhutan-happiness-trail': { coverImage: 'mosaic-1', coverPosition: { desktop: '50% 50%', phone: '50% 50%' } },
  // Kashmir
  'kashmir-paradise-on-earth': { coverImage: 'mosaic-1', coverPosition: { desktop: '50% 55%', phone: '50% 55%' } },
  // Kerala
  'kerala-backwaters-hills': { coverImage: 'mosaic-1', coverPosition: { desktop: '50% 55%', phone: '50% 55%' } },
};
