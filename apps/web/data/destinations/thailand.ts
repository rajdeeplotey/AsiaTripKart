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
  // "Temple sunset", from the Wat Arun cover: the standard page recoloured (theme.layout 'standard': same sections, same
  // order, same sizes), the cover and facts strip included. Contrast (WCAG 2.1): white on #A83A4B 6.25:1 and on #7F2636
  // 9.40:1; #A83A4B on the page #FFFBF8 6.05:1, on white 6.25:1, on the tint #FDF1EF 5.66:1; #2A1B1E on the gold
  // #FFD08A 11.7:1; gold on #7F2636 6.63:1. Gold is never text on white or cream.
  theme: {
    primary: '#A83A4B', primaryDark: '#7F2636', accent: '#FFD08A', accentInk: '#2A1B1E', tint: '#FDF1EF', tintLine: '#F3D2CE', onPrimary: '#FFFFFF',
    pageBg: '#FFFBF8', ink: '#2A1B1E', muted: '#6A5B5C', layout: 'standard', cover: true,
    // Headings (section and block headings, the cover tagline) in Sarabun, a Thai typeface family: 600, upright.
    headingFont: 'sarabun',
  },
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
