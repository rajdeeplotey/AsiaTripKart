// Thailand: the reference destination. Its copy and settings stay in data/thailand/config.ts (the footer reads it
// too); this file only assembles them, plus the hero text that used to sit in the listing components.
import {
  BEST_TIME, BEST_TIME_TIPS, DISCOVER, IMPORTANT_INFO, LISTING_FAQ, MAP_CITIES, PLACES, SEASONAL_BANNERS, STYLE_LABELS,
  THAILAND, WHY_BOOK,
} from '../thailand/config';
import type { DestinationConfig, TripStyle } from './types';

export const thailand: DestinationConfig = {
  slug: 'thailand',
  name: THAILAND.name,
  region: THAILAND.region,
  heading: { accentWords: 'tours & trips', year: '2026–27' },
  heroIntro:
    'Island-hopping in the Andaman Sea, Bangkok’s temples and markets, and the cool northern hills of Chiang Mai, planned by Thailand specialists and fully customisable.',
  searchWords: ['Phuket', 'Krabi', 'Honeymoon', 'Family', 'Bangkok + Pattaya'],
  askExample: 'e.g. Can we add a night in Phi Phi and travel in late December?',
  hero: { image: 'hero-phi-phi-sunrise' },
  bestTime: THAILAND.bestTime,
  currency: THAILAND.currency,
  visaForIndians: THAILAND.visaForIndians,
  enquiryHours: THAILAND.enquiryHours,
  gstRate: THAILAND.gstRate,
  bookingEnabled: THAILAND.bookingEnabled,
  loyalty: THAILAND.loyalty,
  places: PLACES,
  mapCities: MAP_CITIES,
  discover: DISCOVER,
  bestTimeByMonth: BEST_TIME,
  bestTimeTips: BEST_TIME_TIPS,
  whyBook: WHY_BOOK,
  faq: LISTING_FAQ,
  importantInfo: IMPORTANT_INFO,
  seasonalBanners: SEASONAL_BANNERS,
  styles: Object.keys(STYLE_LABELS) as TripStyle[],
  festivalChip: 'Festivals (Songkran / Loy Krathong)',
  buildYourOwnImage: 'phang-nga-bay-karst',
  callbackImage: 'railay-beach',
  seo: {
    title: 'Thailand Tour Packages 2026–27: Phuket, Krabi, Bangkok & More',
    // "{count}" and "{minPrice}" are filled from the package data.
    description: '{count} Thailand holiday packages from {minPrice} per person: island hopping, honeymoons, family trips and group tours, fully customisable with hotels, transfers and sightseeing.',
    ogTitle: 'Thailand tours & trips 2026–27',
    ogDescription: 'Island hopping, honeymoons, family trips and group tours across Thailand, planned by specialists.',
  },
  analytics: { page: 'thailand', callbackKey: 'atk:th-callback' },
};
