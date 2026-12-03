import type { Img } from './data';
import THEME_PHOTOS from './theme-photos.json';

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
 * Honeymoon theme only, by package slug: real sunset photos of places each trip visits (Pexels, credits in
 * public/images/honeymoon/CREDITS.md; originals in public/images/honeymoon/originals, served as 2400px WebP), each with
 * its focal point (focal: the subject’s centre as fractions of the photo, and the served file’s pixel size), so the
 * trip panels centre the subject between the trip text and the curve (focalFit.ts). clear: no darkening beyond the
 * text, so the sunset shows in its real colours. The same trips under other themes, and everywhere else on the site,
 * keep their usual photos and positions.
 *
 * sizes: a panel’s photo is drawn as wide as the stage is tall x its aspect ratio (up to ~1350px, ~1420px with the hover
 * zoom), whatever the panel’s width, so 60vw gets a 1440px floor: 60vw alone (or 45vw) would fetch a smaller file than
 * is drawn and the browser would enlarge it.
 */
const HONEYMOON_SIZES = '(max-width: 900px) 100vw, max(60vw, 1440px)';

/**
 * The same for the per-category photos, by the photo's own shape: drawn as wide as the stage is tall (about 800px; 400px
 * on phones) x its aspect ratio, so a panorama (the festival photo, about 2.5:1, drawn about 2000px wide) gets a file
 * that wide instead of the 1440px floor, and phones get the width the photo is drawn at, not just the screen's.
 */
function themeSizes(focal?: { w: number; h: number }) {
  const a = focal ? focal.w / focal.h : 1.5;
  return `(max-width: 900px) max(100vw, ${Math.ceil(400 * a)}px), max(60vw, ${Math.max(1440, Math.ceil(800 * a))}px)`;
}

export const HONEYMOON_IMAGES: Record<string, Img> = {
  // Longtail boats on the wet sand, the limestone islands and the setting sun.
  'phuket-krabi-island-hopper': {
    src: '/images/honeymoon/phuket-krabi-island-hopper.webp',
    alt: 'Thailand: Phuket & Krabi Island Hopper: longtail boats on a beach in Krabi at sunset',
    focal: { fx: 0.5, fy: 0.66, w: 2400, h: 1600 },
    quality: 90,
    sizes: HONEYMOON_SIZES,
    clear: true,
  },
  // The boat on the glowing bay, under the pink and orange sky.
  'bali-ubud-seminyak-escape': {
    src: '/images/honeymoon/bali-ubud-seminyak-escape.webp',
    alt: 'Bali: Ubud & Seminyak Escape: a boat on a calm bay at sunset on Nusa Penida, Bali',
    focal: { fx: 0.4, fy: 0.6, w: 2400, h: 1854 },
    quality: 90,
    sizes: HONEYMOON_SIZES,
    clear: true,
  },
  // The villa’s deck and private pool, with the sunset glowing on the horizon beside it.
  'maldives-water-villa-retreat': {
    src: '/images/honeymoon/maldives-water-villa-retreat.webp',
    alt: 'Maldives Water Villa Retreat: the deck and private pool of an overwater villa at sunset in the Maldives',
    focal: { fx: 0.6, fy: 0.5, w: 2400, h: 1600 },
    quality: 90,
    sizes: HONEYMOON_SIZES,
    clear: true,
  },
};

/**
 * Per-category trip photos (scripts/theme-photos.mjs → theme-photos.json, credits in public/images/themes/<theme>/
 * CREDITS.md): a trip that appears under several categories shows that category's side of it there, so no photo
 * repeats across the section. A panel with no entry here uses the trip's own photo (TRIP_IMAGES).
 */
type PhotoEntry = { src: string; alt: string; focal?: { fx: number; fy: number; w: number; h: number } };
export const THEME_TRIP_IMAGES: Record<string, Record<string, Img>> = Object.fromEntries(
  Object.entries(THEME_PHOTOS as Record<string, Record<string, PhotoEntry>>).map(([theme, slots]) => [
    theme,
    Object.fromEntries(Object.entries(slots).map(([trip, e]) => [trip, { ...e, quality: 90, sizes: themeSizes(e.focal), clear: true }])),
  ]),
);
