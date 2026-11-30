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
  // "Lagoon teal", from the turquoise lagoon cover (it replaced "Temple sunset", deep rose #A83A4B with gold, with the
  // Wat Arun cover): the standard page recoloured (theme.layout 'standard': same sections, same order, same sizes), the
  // cover and facts strip included. Contrast (WCAG 2.1): white on #0B6B6B 6.31:1 and on #084F50 9.36:1; #0B6B6B on
  // white 6.31:1, on the page #FBFDFC 6.17:1, on the tint #EAF6F4 5.70:1; #16282A on the gold #FFC76B 9.94:1; gold on
  // #084F50 6.07:1 (on #0B6B6B 4.09:1: large text only). Gold is never text on white or the pale page. Text #16282A,
  // muted #586769 (5.78:1 on the page), hairlines #E3EAE8.
  theme: {
    primary: '#0B6B6B', primaryDark: '#084F50', accent: '#FFC76B', accentInk: '#16282A', tint: '#EAF6F4', tintLine: '#C4E3DE', onPrimary: '#FFFFFF',
    pageBg: '#FBFDFC', ink: '#16282A', muted: '#586769', line: '#E3EAE8', layout: 'standard', cover: true,
    // Headings (section and block headings, the cover tagline) in Sarabun, a Thai typeface family: 600, upright.
    headingFont: 'sarabun',
  },
  // Trip pages and booking steps only (the owner's approved trip-page reference): rose with warm gold; the country page
  // above stays Lagoon teal. Contrast (WCAG 2.1): white on #A83A4B 6.23:1 and on #7F2636 9.40:1; #A83A4B on white
  // 6.23:1, on the page #FFFBF8 6.05:1, on the tint #FDF1EF 5.64:1; #2A1B1E on the gold #FFD08A 11.49:1. Text #2A1B1E,
  // muted #6A5B5C (6.25:1 on the page), hairlines #EFE4E1; cards white; headings Sarabun from the theme above.
  tripColours: {
    primary: '#A83A4B', primaryDark: '#7F2636', accent: '#FFD08A', accentInk: '#2A1B1E', tint: '#FDF1EF', tintLine: '#F3D2CE',
    pageBg: '#FFFBF8', ink: '#2A1B1E', muted: '#6A5B5C', line: '#EFE4E1',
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
