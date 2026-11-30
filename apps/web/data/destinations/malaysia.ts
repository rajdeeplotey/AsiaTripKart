// Malaysia. Packages, counts and prices come from the catalogue (lib/content.ts); nothing here is a
// price or a count (the catalogue has no Malaysia trips yet: the page shows the "new trips" card). Facts and their sources (research notes, 2026-11-18):
// - bestTime:
//   https://en.wikipedia.org/wiki/Langkawi (“short dry season from December to February”; Malaysian Meteorological Department climate table: Dec 57.5, Jan 23.9, Feb 32.7 mm)
//   https://en.wikipedia.org/wiki/George_Town,_Penang (Penang Intl Airport 1991–2020, WMO: Jan 80.3, Feb 85.8, Dec 116.5 mm; Oct 336.6 wettest)
//   https://www.lonelyplanet.com/articles/best-time-to-visit-malaysia (Dec–Feb high season, best for the west coast; read via search snippet only, page returned 403)
// - currency:
//   https://en.wikipedia.org/wiki/Malaysian_ringgit (ringgit, symbol RM, ISO MYR, issued by the Central Bank of Malaysia)
// - bestTimeByMonth:
//   https://en.wikipedia.org/wiki/Kuala_Lumpur (climate table, Sultan Abdul Aziz Shah Airport, 1991–2020 normals, WMO): temp column = Kuala Lumpur mean daily maximum, rounded (Jan 32.6, Feb 33.3, Mar 33.7, Apr 33.7, May 33.6, Jun 33.3, Jul 32.8, Aug 32.8, Sep 32.7, Oct 32.6, Nov 32.3, Dec 32.0). KL rainfall: Apr 301.5, Jun 145.8 (driest), Nov 355.8 (wettest) mm.
//   https://en.wikipedia.org/wiki/Langkawi (rainfall Mar 104.8, Apr 196.6, May 206.9, Jun 249.9, Jul 265.5, Aug 319.2, Sep 340.6, Oct 372.5 wettest, Nov 193.0 mm)
//   https://en.wikipedia.org/wiki/George_Town,_Penang (Penang rainfall by month, see bestTime)
//   https://www.timeanddate.com/holidays/malaysia/2027 (Chinese New Year 6 Feb 2027)
// - bestTimeTips:
//   https://en.wikipedia.org/wiki/Langkawi
//   https://en.wikipedia.org/wiki/George_Town,_Penang
//   https://en.wikipedia.org/wiki/Kuala_Lumpur
//   https://en.wikipedia.org/wiki/Cameron_Highlands (daytime temperature “seldom rises over 25 °C”)
//   https://en.wikipedia.org/wiki/Kota_Kinabalu (WMO 1991–2020: Oct 387.3 mm wettest; Feb 78.1 mm driest)
//   https://www.roughguides.com/malaysia/when-to-go (west coast and Sabah see the most rainfall in September and October)
// - faq:
//   Best-time answer: same sources as bestTime / bestTimeTips.
//   Visa answer deliberately states no rule (Thailand pattern, “trips marked “Visa””). Cost answer is the owner’s wording, no numbers ({minPrice} not used because there is no package yet).
// - mapCities:
//   https://en.wikipedia.org/wiki/Kuala_Lumpur (3.14778, 101.69528)
//   https://en.wikipedia.org/wiki/Langkawi (island centre 6.350, 99.800)
//   https://en.wikipedia.org/wiki/George_Town,_Penang (5.41444, 100.32917)
//   https://en.wikipedia.org/wiki/Malacca_City (2.19444, 102.24861)
//   https://en.wikipedia.org/wiki/Tanah_Rata (Cameron Highlands pin = Tanah Rata, largest town, 4.467, 101.383)
//   https://en.wikipedia.org/wiki/Kota_Kinabalu (5.97500, 116.07250)
// - places:
//   https://en.wikipedia.org/wiki/Petronas_Towers (451.9 m, skybridge on floors 41–42)
//   https://en.wikipedia.org/wiki/Batu_Caves (about 13 km north of Kuala Lumpur, limestone, 272 steps, focal point of Thaipusam)
//   https://en.wikipedia.org/wiki/Langkawi (99 islands, duty-free, UNESCO Global Geopark 2007, cable car to Gunung Mat Chinchang and the Sky Bridge, Pantai Cenang)
//   https://en.wikipedia.org/wiki/George_Town,_Penang (UNESCO 2008 with Melaka, clan houses e.g. Khoo Kongsi, “Malaysia’s gastronomical capital”)
//   https://en.wikipedia.org/wiki/Malacca_City (UNESCO 2008; Stadthuys, Dutch Square, Christ Church, A Famosa, Jonker Walk, river cruises; ~152 km from KL)
//   https://en.wikipedia.org/wiki/Cameron_Highlands (800–1,603 m, tea, mossy forest on Mount Brinchang)
//   https://en.wikipedia.org/wiki/Kota_Kinabalu (Sabah capital; Tunku Abdul Rahman Park islands; Kinabalu Park ~90 km)
//   https://en.wikipedia.org/wiki/Kinabalu_National_Park (UNESCO December 2000)
// - festivals:
//   https://www.timeanddate.com/holidays/malaysia/2027 (Thaipusam 22 Jan 2027, state holiday in Johor, KL, Negeri Sembilan, Putrajaya, Penang, Perak, Selangor; Chinese New Year 6–7 Feb 2027; Hari Raya Puasa 10–11 Mar 2027, tentative)
//   https://en.wikipedia.org/wiki/Thaipusam (first full moon of the Tamil month of Thai; thousands at Batu Caves)
//   https://en.wikipedia.org/wiki/Batu_Caves (focal point of Thaipusam)
//   https://en.wikipedia.org/wiki/Hari_Raya_Aidilfitri (section “Malaysia, Singapore, and Brunei”: open houses, non-Muslims welcomed, balik kampung)
// - discover:
//   https://en.wikipedia.org/wiki/Langkawi
//   https://en.wikipedia.org/wiki/George_Town,_Penang
//   https://en.wikipedia.org/wiki/Malacca_City
//   https://en.wikipedia.org/wiki/Tanah_Rata (1,440 m)
//   https://en.wikipedia.org/wiki/Batu_Caves
//   https://en.wikipedia.org/wiki/Thaipusam
// - accent:
//   Contrast computed locally with the WCAG 2.1 relative-luminance formula.
// Accent: The owner’s deep teal, echoing the Strait of Malacca and Langkawi’s waters and the greens of the tea hills; a cool counterpoint to the warm cream page. No flag or emblem used. Contrast: #0E6B6B on #FBF8F3 = 5.95:1; #7BD6CC on #052943 = 8.78:1 (WCAG 2.1 relative-luminance formula).
// Photos: scripts/destination-photos/malaysia.json (credits in public/images/destinations/malaysia/CREDITS.md).
import { BUSINESS, importantInfo, whyBook } from './shared';
import type { DestinationConfig } from './types';

// songket diamonds: Songket, the Malay hand-woven brocade with metallic weft, is known for repeating geometric patterns. Drawn very simply: a row of outlined diamonds (rhombi) with
const MOTIF = `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="20" viewBox="0 0 28 20" fill="none" stroke="#0E6B6B" stroke-opacity=".18" stroke-width="1" stroke-linejoin="round"><path d="M0 10h4M24 10h4"/><path d="M14 3l10 7-10 7-10-7z"/><path d="M14 8l3 2-3 2-3-2z"/></svg>`;

export const malaysia: DestinationConfig = {
  slug: 'malaysia',
  name: 'Malaysia',
  region: 'South-East Asia',
  heading: { accentWords: 'tours & trips', year: '2026–27' },
  heroIntro: 'Kuala Lumpur’s Petronas Twin Towers, the heritage streets of George Town and Malacca, Langkawi’s islands and the tea hills of Cameron Highlands, planned by Malaysia specialists and fully customisable.',
  searchWords: ['Kuala Lumpur', 'Langkawi', 'Honeymoon', 'Family', 'Kuala Lumpur + Penang'],
  askExample: 'e.g. Can we pair Kuala Lumpur with three nights in Langkawi in January?',
  hero: { image: 'hero', mobileImage: 'hero-mobile' },
  bestTime: 'Dec – Feb',
  currency: 'Malaysian Ringgit (RM)',
  ...BUSINESS,
  places: {
    'Kuala Lumpur': { blurb: 'Malaysia’s capital: the 452 m Petronas Twin Towers and their skybridge, and the Batu Caves limestone temple caves 13 km north of the city.', image: 'mosaic-2' },
    Langkawi: { blurb: 'A duty-free archipelago of 99 islands and a UNESCO Global Geopark, with Pantai Cenang beach and a cable car up to the curved Sky Bridge.', image: 'hero' },
    'George Town': { blurb: 'Penang’s UNESCO-listed old town of shophouses, Chinese clan houses and trishaws, known as Malaysia’s food capital.', image: 'mosaic-1' },
    Malacca: { blurb: 'A UNESCO-listed port city on the Strait of Malacca: the red Stadthuys and Christ Church on Dutch Square, the A Famosa gate, Jonker Walk and evening river cruises.' },
    'Cameron Highlands': { blurb: 'Hill country at 800–1,600 m with tea estates, a mossy forest on Gunung Brinchang and daytime temperatures that seldom pass 25 °C.', image: 'mosaic-3' },
    'Kota Kinabalu': { blurb: 'Sabah’s capital on Borneo, with island hops to Tunku Abdul Rahman Park and day trips to Kinabalu Park, a UNESCO World Heritage Site.' },
  },
  mapCities: ['Kuala Lumpur', 'Langkawi', 'George Town', 'Malacca', 'Cameron Highlands', 'Kota Kinabalu'],
  discover: {
    intro: [
      'Malaysia spans the southern end of the Malay Peninsula and the north of Borneo, so one trip can take in a modern capital, two UNESCO-listed trading towns on the Strait of Malacca, cool tea-growing highlands and an archipelago of 99 islands.',
      'Most first trips start in Kuala Lumpur, with the Petronas Twin Towers and the Batu Caves just north of the city. From there, Malacca is about 150 km south, and Penang’s George Town has shophouses, clan houses and some of the country’s best-known food. Langkawi adds beaches and a cable car to the Sky Bridge, while Cameron Highlands has tea estates at around 1,400 m above sea level.',
      'Every Malaysia trip is planned by our specialists to suit you: choose your hotels, add a night on Langkawi or a flight to Kota Kinabalu in Borneo, or time your visit for Thaipusam at Batu Caves in January or February, or for Chinese New Year.',
    ],
    mosaic: [
      { image: 'mosaic-1', label: 'George Town, Penang' },
      { image: 'mosaic-2', label: 'Petronas Twin Towers, Kuala Lumpur' },
      { image: 'mosaic-3', label: 'Cameron Highlands' },
    ],
  },
  bestTimeByMonth: [
    { month: 'Jan', level: 'peak', temp: '33°', note: 'Dry on Langkawi and Penang' },
    { month: 'Feb', level: 'peak', temp: '33°', note: 'Dry; Chinese New Year' },
    { month: 'Mar', level: 'good', temp: '34°', note: 'Langkawi still fairly dry' },
    { month: 'Apr', level: 'good', temp: '34°', note: 'Hot; heavy KL showers' },
    { month: 'May', level: 'good', temp: '34°', note: 'Hot; rain rising on islands' },
    { month: 'Jun', level: 'good', temp: '33°', note: 'KL’s driest month' },
    { month: 'Jul', level: 'good', temp: '33°', note: 'Drier KL; wet Langkawi' },
    { month: 'Aug', level: 'good', temp: '33°', note: 'Wetter on Langkawi' },
    { month: 'Sep', level: 'rainy', temp: '33°', note: 'Penang and Langkawi wet' },
    { month: 'Oct', level: 'rainy', temp: '33°', note: 'Wettest in Penang & Langkawi' },
    { month: 'Nov', level: 'rainy', temp: '32°', note: 'KL’s wettest month' },
    { month: 'Dec', level: 'peak', temp: '32°', note: 'Langkawi’s dry season starts' },
  ],
  bestTimeTips: [
    { title: 'Dec – Feb: best for the west coast', body: 'Langkawi’s short dry season runs from December to February and Penang is driest in January and February, so beaches are calm and sunny. It is also the busiest time, especially over Christmas and Chinese New Year.' },
    { title: 'Mar – Aug: hot, with showers', body: 'Kuala Lumpur stays at 33–34 °C with afternoon thunderstorms, heaviest in April, while June is its driest month. Cameron Highlands is cool all year, with days that seldom pass 25 °C.' },
    { title: 'Sep – Nov: wettest months', body: 'Penang and Langkawi get their heaviest rain in September and October, and November is Kuala Lumpur’s wettest month. Kota Kinabalu is also at its wettest in October.' },
  ],
  whyBook: whyBook('Malaysia’s cities, islands and highlands'),
  faq: [
    { q: 'Do Indian passport holders need a visa for Malaysia?', a: 'Malaysia’s entry rules for Indian travellers change from time to time, so we don’t publish a fixed rule here. Our visa desk confirms the current requirement for your dates when you enquire, and trips marked “Visa” include the paperwork.' },
    { q: 'What is the best time to visit Malaysia?', a: 'December to February is the best time for Langkawi, Penang and the west coast: it is the driest part of the year there. Malaysia is hot all year, with afternoon showers from March to August, and September to November is the wettest period in Penang, Langkawi and Kuala Lumpur. Cameron Highlands stays cool year-round.' },
    { q: 'How much does a Malaysia trip cost from India?', a: 'Every Malaysia trip is planned to your dates and budget: tell us what you want and we’ll send a free quote with hotels, transfers and sightseeing priced.' },
    { q: 'What is included in a Malaysia trip?', a: 'Your quote lists exactly what it covers: hotels with breakfast, airport and inter-city transfers, the sightseeing in your itinerary and, where marked, meals, visa assistance or a tour manager. Flights, personal expenses and tips are not included unless stated.' },
    { q: 'Can I change the hotels or add nights?', a: 'Yes. Every trip can be customised: choose your hotel category, add or remove nights, switch to private transfers or add places like Langkawi, Penang, Cameron Highlands or Kota Kinabalu.' },
  ],
  importantInfo: importantInfo('Chinese New Year, Hari Raya, Christmas, New Year'),
  seasonalBanners: [],
  styles: ['family', 'honeymoon', 'luxury', 'adventure', 'customisable', 'budget'],
  buildYourOwnImage: 'mosaic-3',
  callbackImage: 'mosaic-1',
  accent: {
    color: '#0E6B6B',
    onDark: '#7BD6CC',
    motif: { name: 'songket diamonds', svg: MOTIF, size: 20 },
    heroShade: 0.3,
  },
  // "Bright orange + white": the sunset orange of the cover photo (public/MALAYSIA_ENHANCED.jpg), with white highlights on it:
  // the standard page recoloured (theme.layout 'standard': same sections, same order, same sizes), the cover card and
  // facts strip included. It takes over from the teal accent above (the theme redefines --dest-accent and turns the
  // heading motif off, theme.ts). Contrast (WCAG 2.1): white on #C2570A 4.50:1 (buttons, and text from 14px bold / 18px),
  // white on #8F3E06 7.34:1; #C2570A on white 4.50:1, on the page #FFFDFB 4.44:1 and on the tint 4.12:1, so orange text
  // below 14px bold is #A84A08 (textPrimary: 5.76:1 on white, 5.27:1 on the tint). Text #2A1C15 (16.2:1 on the page),
  // muted #6B5C54 (6.3:1).
  theme: {
    primary: '#C2570A', primaryDark: '#8F3E06', accent: '#FFFFFF', accentInk: '#8F3E06', tint: '#FDF3EC', tintLine: '#F3D9C8', onPrimary: '#FFFFFF',
    pageBg: '#FFFDFB', ink: '#2A1C15', muted: '#6B5C54', line: '#EFE4DD', layout: 'standard', cover: true,
    // The facts strip's labels in the primary and its border in the tint line.
    factsInPrimary: true,
    // The "New Malaysia trips are being added" box's dashed border in the tint line.
    emptyInTintLine: true,
    // Small orange text (below 14px bold) in #A84A08; the accent is white (highlights on the orange blocks).
    textPrimary: '#A84A08',
    whiteAccent: true,
    // Headings (the cover title, section and block headings) in Lexend, 500, upright, letter-spacing -0.01em, about 6%
    // smaller than the serif sizes (Lexend is wide).
    headingFont: 'lexend',
  },
  seo: {
    title: 'Malaysia Tour Packages 2026–27: Kuala Lumpur, Langkawi, Penang & More',
    description: 'Plan a Malaysia trip from India: Kuala Lumpur’s twin towers, Langkawi’s islands, George Town’s heritage streets and Cameron Highlands’ tea hills, made to measure.',
    ogTitle: 'Malaysia tours & trips 2026–27',
    ogDescription: 'Kuala Lumpur, Penang, Langkawi and the Cameron Highlands, planned by Malaysia specialists and fully customisable.',
  },
  analytics: { page: 'malaysia', callbackKey: 'atk:malaysia-callback' },
};
