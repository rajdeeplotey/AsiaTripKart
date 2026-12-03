// Vietnam. Packages, counts and prices come from the catalogue (lib/content.ts, country "Vietnam"); nothing here is a
// price or a count. Facts and their sources:
// - Best time Mar–May countrywide; Hanoi rainy Jun–Aug; Hoi An heavy rain and floods Sep–Nov; Ha Long Bay best Apr–Jun and
//   Sep–Nov, storms can cancel cruises: https://vietnam.travel/things-to-do/weather-and-climate-vietnam/ (Vietnam National
//   Authority of Tourism)
// - Monthly temperatures = Hanoi mean daily maximum, 1991–2020 (WMO): https://en.wikipedia.org/wiki/Hanoi (climate table);
//   Hoi An / Da Nang rainfall: https://en.wikipedia.org/wiki/Da_Nang (climate table)
// - Tet usually Jan or Feb, many businesses close: https://vietnam.travel/faqs/ ; Tet 2027 = 6 Feb:
//   https://www.timeanddate.com/holidays/vietnam/
// - Mid-Autumn Festival (mid-8th lunar month): https://vietnam.travel/things-to-do/vietnams-magical-mid-autumn-festival/
// - Currency đồng (₫, VND): https://en.wikipedia.org/wiki/Vietnamese_%C4%91%E1%BB%93ng
// - Places: Hoan Kiem Lake https://en.wikipedia.org/wiki/Ho%C3%A0n_Ki%E1%BA%BFm_Lake ; Ha Long Bay (UNESCO 1994)
//   https://en.wikipedia.org/wiki/H%E1%BA%A1_Long_Bay ; Hoi An Ancient Town (UNESCO 1999)
//   https://en.wikipedia.org/wiki/H%E1%BB%99i_An_Ancient_Town ; Da Nang https://www.vietnam.travel/places-to-go/central-vietnam/da-nang ;
//   Trang An (UNESCO 2014) https://en.wikipedia.org/wiki/Tr%C3%A0ng_An_Scenic_Landscape_Complex ;
//   Ho Chi Minh City https://en.wikipedia.org/wiki/Ho_Chi_Minh_City ; Phu Quoc https://en.wikipedia.org/wiki/Ph%C3%BA_Qu%E1%BB%91c
// - Map coordinates: the Wikipedia pages above (scripts/destination-maps.json).
// Photos: scripts/destination-photos/vietnam.json (credits in public/images/destinations/vietnam/CREDITS.md).
import { BUSINESS, importantInfo, whyBook } from './shared';
import type { DestinationConfig } from './types';

// Lotus line: one open three-petal lotus on a broken waterline (one 140 × 30 tile, repeated).
const LOTUS = `<svg xmlns="http://www.w3.org/2000/svg" width="140" height="30" viewBox="0 0 140 30" fill="none" stroke="#B23A1E" stroke-opacity=".2" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"><path d="M0 26H52M88 26H140"/><path d="M70 24C64 17 65 9 70 4C75 9 76 17 70 24Z"/><path d="M70 24C61 23 56 17 55 11C62 12 67 17 70 24M70 24C79 23 84 17 85 11C78 12 73 17 70 24"/><path d="M58 26C63 28 77 28 82 26"/></svg>`;

export const vietnam: DestinationConfig = {
  slug: 'vietnam',
  name: 'Vietnam',
  catalogCountry: 'Vietnam',
  region: 'South-East Asia',
  heading: { accentWords: 'tours & trips', year: '2026–27' },
  heroIntro:
    'An overnight cruise among Ha Long Bay’s limestone islands, Hanoi’s lakes and Old Quarter, and the lantern-lit streets of Hoi An, planned by Vietnam specialists and fully customisable.',
  // The catalogue trip on its own route photos: Ha Long Bay (lead), Hoi An, Hanoi.
  packagePhotos: { 'vietnam-hanoi-halong-hoian': ['mosaic-2', 'mosaic-1', 'mosaic-3'] },
  searchWords: ['Hanoi', 'Ha Long Bay', 'Family', 'Adventure', 'Hanoi + Hoi An'],
  askExample: 'e.g. Can we add a night in Ninh Binh and travel in early April?',
  hero: { image: 'hero', mobileImage: 'hero-mobile' },
  bestTime: 'Mar – May',
  currency: 'Vietnamese Dong (₫)',
  ...BUSINESS,
  places: {
    Hanoi: { blurb: 'Vietnam’s capital: Hoan Kiem Lake and its red Huc Bridge, the busy Old Quarter, French-era boulevards and street food like pho and bun cha.', image: 'mosaic-3' },
    'Ha Long': { blurb: 'Gateway to Ha Long Bay, a UNESCO World Heritage Site of limestone islands and caves, best seen on an overnight cruise.', image: 'mosaic-2' },
    'Hoi An': { blurb: 'A UNESCO-listed old trading port on the Thu Bon River, with yellow merchant houses, the 17th-century Japanese Bridge and silk lanterns at night.', image: 'mosaic-1' },
    'Da Nang': { blurb: 'Central Vietnam’s coastal city and the nearest airport to Hoi An, with long sandy beaches and the Marble Mountains.' },
    'Ninh Binh': { blurb: 'South of Hanoi: Trang An’s limestone peaks, rice fields and rowing-boat trips through caves, a UNESCO World Heritage Site.' },
    'Ho Chi Minh City': { blurb: 'Vietnam’s largest city, still widely called Saigon: Ben Thanh Market, the Notre-Dame Cathedral and the gateway to the Mekong Delta.' },
    'Phu Quoc': { blurb: 'Vietnam’s largest island, in the Gulf of Thailand, with sandy beaches and a sea-crossing cable car to Hon Thom.' },
  },
  mapCities: ['Hanoi', 'Ninh Binh', 'Ha Long', 'Da Nang', 'Hoi An', 'Ho Chi Minh City', 'Phu Quoc'],
  discover: {
    intro: [
      'Vietnam stretches down the eastern edge of mainland South-East Asia, from the limestone bays and hills of the north to the old trading towns and beaches of the centre and the Mekong Delta in the south, with street food and centuries of history in between.',
      'Most first trips start in Hanoi, with its lakes and busy Old Quarter, then head to Ha Long Bay for a night among its limestone islands and caves. A short flight south to Da Nang brings you to Hoi An, a UNESCO-listed port town of yellow merchant houses, riverside cafés and silk lanterns. Ninh Binh, Ho Chi Minh City and Phu Quoc’s beaches are easy additions.',
      'Every AsiaTripKart package is built by our Vietnam specialists and can be changed: swap a hotel, add a night, upgrade your Ha Long Bay cruise, or time your trip for Tet in late January or February, or for the Mid-Autumn Festival in September or early October.',
    ],
    mosaic: [
      { image: 'mosaic-1', label: 'Hoi An Old Town' },
      { image: 'mosaic-2', label: 'Ha Long Bay' },
      { image: 'mosaic-3', label: 'Hoan Kiem Lake, Hanoi' },
    ],
  },
  bestTimeByMonth: [
    { month: 'Jan', level: 'good', temp: '20°', note: 'Cool north, drier Hoi An' },
    { month: 'Feb', level: 'good', temp: '22°', note: 'Tet: some places close' },
    { month: 'Mar', level: 'peak', temp: '26°', note: 'Mild, mostly dry spring' },
    { month: 'Apr', level: 'peak', temp: '29°', note: 'Warm; Ha Long season starts' },
    { month: 'May', level: 'peak', temp: '33°', note: 'Hot; showers start in north' },
    { month: 'Jun', level: 'good', temp: '35°', note: 'Hot; Hoi An mostly dry' },
    { month: 'Jul', level: 'rainy', temp: '34°', note: 'Wet north; storms possible' },
    { month: 'Aug', level: 'rainy', temp: '33°', note: 'Wettest month in Hanoi' },
    { month: 'Sep', level: 'good', temp: '32°', note: 'Mid-Autumn; central rains' },
    { month: 'Oct', level: 'rainy', temp: '30°', note: 'Hoi An’s wettest month' },
    { month: 'Nov', level: 'rainy', temp: '27°', note: 'Floods possible in Hoi An' },
    { month: 'Dec', level: 'good', temp: '21°', note: 'Cool, dry days in Hanoi' },
  ],
  bestTimeTips: [
    { title: 'Mar – May: best all round', body: 'Vietnam’s tourism board rates March to May as the best weather countrywide: warm, mostly dry days in Hanoi and Hoi An, and from April the start of the best Ha Long Bay season.' },
    { title: 'Jun – Aug: hot and wet in the north', body: 'Hanoi’s rainy season brings heat, humidity and heavy showers, and tropical storms can occasionally cancel Ha Long Bay cruises. Hoi An stays hot and mostly dry.' },
    { title: 'Sep – Feb: dry north, wet centre', body: 'Hanoi and Ha Long are pleasant from September to November and cool from late December, while Hoi An gets heavy rain and some floods from September to November. Tet (late January or February) closes many businesses for several days.' },
  ],
  whyBook: whyBook('Vietnam’s cities, bays and seasons'),
  faq: [
    { q: 'Do Indian passport holders need a visa for Vietnam?', a: 'Vietnam’s entry rules for Indian travellers change from time to time, so we don’t publish a fixed rule here. Our visa desk confirms the current requirement for your dates when you enquire, and packages marked “Visa” include the paperwork.' },
    { q: 'What is the best time to visit Vietnam?', a: 'March to May is the best all-round time for a Hanoi, Ha Long Bay and Hoi An trip: warm and mostly dry. June to August is hot and wet in the north, and from September to November Hoi An and the central coast get heavy rain, while Hanoi is dry and pleasant from September to December and cool from late December to March.' },
    { q: 'How much does a Vietnam trip cost from India?', a: 'Our Vietnam packages start from {minPrice} per person on twin sharing for hotels, transfers and sightseeing. Flights are optional and quoted separately, so you can use your own or ask us to add them.' },
    { q: 'What is included in a Vietnam package?', a: 'Each package lists exactly what it covers: hotels with breakfast, airport and inter-city transfers, the sightseeing in the itinerary (including the Ha Long Bay cruise where listed) and, where marked, meals, visa assistance or a tour manager. Flights, personal expenses and tips are not included unless stated.' },
    { q: 'Can I change the hotels or add nights?', a: 'Yes. Every package can be customised: change hotel category, add or remove nights, switch to private transfers, upgrade your Ha Long Bay cruise or add places like Ninh Binh, Ho Chi Minh City or Phu Quoc.' },
  ],
  importantInfo: importantInfo('Tet, Christmas, New Year'),
  seasonalBanners: [],
  styles: ['family', 'adventure', 'honeymoon', 'customisable', 'budget', 'luxury'],
  buildYourOwnImage: 'mosaic-3',
  callbackImage: 'mosaic-1',
  accent: {
    // Lacquer red (Vietnamese lacquerware, Hoi An's red lanterns): 5.64:1 on the cream #FBF8F3. Lantern gold on dark: 8.40:1 on #052943.
    color: '#B23A1E',
    onDark: '#F0B95C',
    motif: { name: 'lotus line', svg: LOTUS, size: 30 },
    effect: 'lanterns',
  },
  // "Ha Long teal + sand": the green-blue water of Ha Long Bay with warm sand: the standard page recoloured (theme.layout
  // 'standard': same sections, same order, same sizes), the cover's block and the facts strip included (the cover's own
  // name and breadcrumb are forest green #1F4429, covers.json). Contrast (WCAG 2.1): white on #17707A 5.78:1, on #0F4F57
  // 9.23:1; #17707A on white 5.78:1, on the page #FAFDFD 5.65:1, on the tint 5.21:1; #2A1E08 on the sand #F3D9A4
  // 11.86:1. The sand is under 4.5:1 as text on #17707A (4.20:1), so text on the coloured blocks (highlight words, small
  // labels) uses the lighter sand #F7E6C2 (4.69:1 on #17707A, 7.37:1 on #0F4F57, theme.highlight); the phones' title
  // keeps the sand (34px: large text, 3:1). Sand is never text on white or the pale page. Text #12282B 15.05:1, muted
  // #55696C 5.67:1.
  // Was "Karst green" (kept on purpose, owner's request): primary #2F5E3B, primaryDark #1F4429, accent #F4A261,
  // accentInk #1D2A1F, tint #EFF6EE, tintLine #CFE3D0, pageBg #FBFDFA, ink #1B2A20, muted #5A685E, line #E2EAE3,
  // headings Be Vietnam Pro 600.
  // Before that "Temple vermilion" (kept on purpose, owner's request): primary #A8401F, primaryDark #7C2C13, accent
  // #F7CF7A, accentInk #2B1A12, tint #FCF2EB, tintLine #F1D6C6, pageBg #FFFCF9, ink #261C17, muted #6B5F58.
  // A theme also turns the heading motif off (theme.ts), so the lotus row above no longer shows.
  theme: {
    primary: '#17707A', primaryDark: '#0F4F57', accent: '#F3D9A4', accentInk: '#2A1E08', tint: '#EBF5F6', tintLine: '#C8E3E6', onPrimary: '#FFFFFF',
    pageBg: '#FAFDFD', ink: '#12282B', muted: '#55696C', line: '#DDEBED', layout: 'standard', cover: true,
    // The facts strip's labels and icons in the primary and its border in the tint line; the short line before eyebrows
    // in the primary; the "no matching trips" box in the tint line.
    factsInPrimary: true,
    kickerLinePrimary: true,
    emptyInTintLine: true,
    // Highlight words, small labels and ticks on the coloured blocks in the lighter sand.
    highlight: '#F7E6C2',
    // Headings (section and block headings) in Jost, 500, upright, letter-spacing 0 (Kashmir's instance and rules); the
    // cover's name is Cormorant Garamond (covers.json low.sky). Was Be Vietnam Pro 600.
    headingFont: 'jost',
  },
  seo: {
    title: 'Vietnam Tour Packages 2026–27: Hanoi, Ha Long Bay, Hoi An & More',
    description: 'Plan a Vietnam trip from India: Hanoi’s lakes and Old Quarter, a night on Ha Long Bay and lantern-lit Hoi An, in packages our specialists customise.',
    ogTitle: 'Vietnam tours & trips 2026–27',
    ogDescription: 'Ha Long Bay, Hanoi and Hoi An, planned by Vietnam specialists and fully customisable.',
  },
  analytics: { page: 'vietnam', callbackKey: 'atk:vietnam-callback' },
};
