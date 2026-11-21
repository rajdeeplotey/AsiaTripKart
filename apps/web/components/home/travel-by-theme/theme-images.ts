import type { Img } from './data';

/* Photos for the Travel by theme section only (public/images/themes, credits in public/images/themes/CREDITS.md).
   Other pages keep the packages' own photos: a trip missing here falls back to its first package photo. */

/** Ring card photo per theme (800 x 1200). Also the panel photo for a theme with no packages. */
export const RING_IMAGES: Record<string, Img> = {
  honeymoon: { src: '/images/themes/ring/honeymoon.webp', alt: 'Honeymoon: a couple on the beach at sunset in the Maldives' },
  family: { src: '/images/themes/ring/family.webp', alt: 'Family: a little girl running to her parents on a sandy beach' },
  adventure: { src: '/images/themes/ring/adventure.webp', alt: 'Adventure: kayakers paddling between limestone cliffs in El Nido, Philippines' },
  luxury: { src: '/images/themes/ring/luxury.webp', alt: 'Luxury: a private infinity pool above a tropical sea' },
  pilgrimage: { src: '/images/themes/ring/pilgrimage.webp', alt: 'Pilgrimage: the Golden Temple in Amritsar reflected in its sacred pool' },
  wellness: { src: '/images/themes/ring/wellness.webp', alt: 'Wellness: meditating in lotus pose by a pool in a tropical garden in Indonesia' },
  festival: { src: '/images/themes/ring/festival.webp', alt: 'Festivals: colourful Lanna paper lanterns hung for a festival in Thailand' },
  wildlife: { src: '/images/themes/ring/wildlife.webp', alt: 'Wildlife: a mother orangutan and her baby in the Borneo forest canopy' },
  cruise: { src: '/images/themes/ring/cruise.webp', alt: 'Cruises: a traditional houseboat under palm trees on the Kerala backwaters' },
};

/** Wide photo for a theme with no packages, shown as its one full-width panel (1920 px). Others use the ring photo. */
export const WIDE_IMAGES: Record<string, Img> = {
  cruise: { src: '/images/themes/bg/cruise.webp', alt: 'Cruises: a traditional houseboat under palm trees on the Kerala backwaters' },
};

/** Trip panel photo per package slug (1400–1600 px). `focus` keeps the subject in the tall panels and phone strips. */
export const TRIP_IMAGES: Record<string, Img> = {
  'phuket-krabi-island-hopper': { src: '/images/themes/trips/phuket-krabi-island-hopper.webp', alt: 'Thailand: Phuket & Krabi Island Hopper: longtail boats under the limestone cliffs of Railay Beach, Krabi' },
  'bali-ubud-seminyak-escape': { src: '/bvali5.jpg', alt: 'Bali: Ubud & Seminyak Escape: a tiered temple above green rice terraces, with a volcano and the rising sun behind' },
  'maldives-water-villa-retreat': { src: '/images/themes/trips/maldives-water-villa-retreat.webp', alt: 'Maldives Water Villa Retreat: overwater villas curving across a turquoise lagoon' },
  'vietnam-hanoi-halong-hoian': { src: '/images/themes/trips/vietnam-hanoi-halong-hoian.webp', alt: 'Vietnam: Hanoi, Ha Long Bay & Hoi An: a cruise boat among the limestone islands of Ha Long Bay', focus: '50% 42%' },
  'dubai-city-desert-getaway': { src: '/images/themes/trips/dubai-city-desert-getaway.webp', alt: 'Dubai City & Desert Getaway: the Dubai skyline and Burj Khalifa across the sea' },
  'silk-road-samarkand-bukhara': { src: '/images/themes/trips/silk-road-samarkand-bukhara.webp', alt: 'Silk Road: Tashkent, Samarkand & Bukhara: the Registan in Samarkand' },
  'bhutan-happiness-trail': { src: '/images/themes/trips/bhutan-happiness-trail.webp', alt: "Bhutan: Thimphu, Punakha & Tiger's Nest: Tiger's Nest monastery on its cliff above the Paro valley" },
  'japan-cherry-blossom-trail': { src: '/images/themes/trips/japan-cherry-blossom-trail.webp', alt: 'Japan Cherry Blossom Trail: Chureito Pagoda and Mount Fuji with cherry blossoms', focus: '62% 50%' },
  'nepal-kathmandu-pokhara': { src: '/images/themes/trips/nepal-kathmandu-pokhara.webp', alt: 'Nepal: Kathmandu & Pokhara: Machapuchare and the Annapurnas reflected in Phewa Lake, Pokhara', focus: '50% 8%' },
  'kerala-backwaters-hills': { src: '/images/themes/trips/kerala-backwaters-hills.webp', alt: 'Kerala: Munnar, Thekkady & Backwaters: tea plantations on the hills of Munnar' },
  'sri-lanka-hill-country-coast': { src: '/images/themes/trips/sri-lanka-hill-country-coast.webp', alt: 'Sri Lanka: Hill Country & South Coast: the Nine Arch Bridge in the forest at Ella', focus: '50% 70%' },
};

/**
 * Honeymoon theme only, by package slug: the owner's photo for its Thailand trip (public/traveltheme/2.png, the original,
 * so next/image encodes it only once) and this section's stock photos for Bali and Maldives, each with its focal point
 * (focal: the subject's centre as fractions of the photo, and the photo's pixel size), so the trip panels centre the
 * subject in the panel's visible area (focalFit.ts). The same trips under other themes, and everywhere else on the
 * site, keep their usual photos and positions. No colour grade is applied.
 */
export const HONEYMOON_IMAGES: Record<string, Img> = {
  'phuket-krabi-island-hopper': {
    src: '/traveltheme/2.png',
    alt: 'Thailand: Phuket & Krabi Island Hopper',
    // The couple and the boat's edge under their feet: x 732–990, y 560–800.
    focal: { fx: 0.513, fy: 0.726, w: 1679, h: 937, box: [0.436, 0.598, 0.59, 0.854] },
    quality: 90,
    // A panel's photo is drawn as wide as the stage is tall x 1.79 (up to ~1430px with the hover zoom), whatever the
    // panel's width, so 60vw gets a floor: below 2400px wide 60vw alone would fetch a smaller file than is drawn.
    sizes: '(max-width: 900px) 100vw, max(60vw, 1440px)',
  },
  // The temple above the rice terraces, with the volcano behind.
  'bali-ubud-seminyak-escape': { ...TRIP_IMAGES['bali-ubud-seminyak-escape']!, focal: { fx: 0.72, fy: 0.38, w: 735, h: 490 } },
  // The curve of overwater villas.
  'maldives-water-villa-retreat': { ...TRIP_IMAGES['maldives-water-villa-retreat']!, focal: { fx: 0.56, fy: 0.58, w: 1600, h: 1066 } },
};
