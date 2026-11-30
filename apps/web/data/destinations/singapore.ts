// Singapore. Packages, counts and prices come from the catalogue (lib/content.ts); nothing here is a
// price or a count (the catalogue has no Singapore trips yet: the page shows the "new trips" card). Facts and their sources (research notes, 2026-11-18):
// - bestTime:
//   https://www.weather.gov.sg/climate-climate-of-singapore/ (Meteorological Service Singapore: “The driest month is February which is during the dry phase of the Northeast Monsoon”; NE monsoon wet phase Dec–early Jan, dry phase late Jan–early Mar; inter-monsoon late Mar–May with afternoon thunderstorms and maximum temperatures above 32°C)
//   https://www.lonelyplanet.com/articles/best-time-to-visit-singapore (Lonely Planet: February to April as the best time, for festivals; page returned 403 to the fetch tool, read via search snippet only)
// - currency:
//   https://en.wikipedia.org/wiki/Singapore_dollar (“normally abbreviated with the dollar sign $, or S$”; ISO SGD; issued by the Monetary Authority of Singapore)
//   https://www.mas.gov.sg/currency (MAS issues Singapore currency)
// - bestTimeByMonth:
//   https://www.weather.gov.sg/climate-climate-of-singapore/ (1991–2020 normals: rainfall Dec 331.9 mm wettest, Nov 252.3, Jan 221.6, Feb 105.1 driest; mean daily max Dec 30.5, Jan 30.6, Mar 32.2, Apr 32.4, May 32.3, Jun–Oct 31.4–31.9 °C; SW monsoon Jun–Sep with Sumatra squalls; Oct–Nov inter-monsoon wetter)
//   https://en.wikipedia.org/wiki/Climate_of_Singapore (climate table, 1991–2020 normals, National Environment Agency; Changi climate station): temp column = mean daily maximum rounded half up (Jan 30.6, Feb 31.5, Mar 32.2, Apr 32.4, May 32.3, Jun 31.9, Jul 31.4, Aug 31.4, Sep 31.6, Oct 31.8, Nov 31.2, Dec 30.5). One figure covers the whole island; the city is small enough that there is no separate tourist-area station.
//   https://www.timeanddate.com/holidays/singapore/2027 (National Day 9 Aug; Hari Raya Puasa 10 Mar 2027 tentative; Deepavali 28 Oct 2027)
// - bestTimeTips:
//   https://www.weather.gov.sg/climate-climate-of-singapore/
//   https://www.timeanddate.com/holidays/singapore/2027 (Chinese New Year 6 Feb 2027, National Day 9 Aug, Deepavali 28 Oct 2027)
//   https://www.visitsingapore.com/whats-happening/all-happenings/festivals/chinese-new-year/ (Chinatown Street Light Up)
// - faq:
//   https://www.weather.gov.sg/climate-climate-of-singapore/ (best-time answer)
//   Visa answer deliberately states no rule (Thailand pattern; “packages marked” changed to “trips marked” because Singapore has no packages yet). Cost answer is the wording given by the owner, with no numbers.
// - mapCities:
//   https://en.wikipedia.org/wiki/Marina_Bay,_Singapore (1.28444, 103.85583)
//   https://en.wikipedia.org/wiki/Gardens_by_the_Bay (1.28472, 103.86500)
//   https://en.wikipedia.org/wiki/Chinatown,_Singapore (1.28361, 103.84417)
//   https://en.wikipedia.org/wiki/Little_India,_Singapore (1.3065, 103.8518)
//   https://en.wikipedia.org/wiki/Sentosa (1°14′53″N 103°49′48″E = 1.24806, 103.83000)
//   https://en.wikipedia.org/wiki/Jewel_Changi_Airport (1.3644, 103.9915)
// - places:
//   https://en.wikipedia.org/wiki/Marina_Bay_Sands (SkyPark public observation deck with 360-degree views; Spectra light and water show staged each evening at the Event Plaza)
//   https://en.wikipedia.org/wiki/Marina_Bay,_Singapore (Helix Bridge; Merlion viewpoint)
//   https://en.wikipedia.org/wiki/Merlion (statue at Merlion Park, near the mouth of the Singapore River on Marina Bay)
//   https://en.wikipedia.org/wiki/Gardens_by_the_Bay (105 hectares; 18 Supertrees 25–50 m; OCBC Skyway elevated walkway; Flower Dome; Cloud Forest)
//   https://en.wikipedia.org/wiki/Chinatown,_Singapore (Sri Mariamman Temple; Pagoda Street; hawkers in Chinatown Complex)
//   https://en.wikipedia.org/wiki/Little_India,_Singapore (Serangoon Road “the main commercial thoroughfare”; Tekka; Sri Veeramakaliamman Temple; Deepavali festive lights)
//   https://en.wikipedia.org/wiki/Tekka_Centre (“a wet market, food centre and shops”, at Bukit Timah Road and Serangoon Road)
//   https://en.wikipedia.org/wiki/Sri_Mariamman_Temple,_Singapore (“Singapore's first and oldest Hindu temple”, 244 South Bridge Road)
//   https://en.wikipedia.org/wiki/Sentosa (Universal Studios Singapore in Resorts World Sentosa; cable car to Mount Faber; Sentosa Express monorail, Sentosa Boardwalk and causeway; Siloso, Palawan and Tanjong beaches)
//   https://en.wikipedia.org/wiki/Jewel_Changi_Airport (Rain Vortex “standing at 40 metres (130 ft) high”; Forest Valley spanning five storeys; opened 2019)
// - festivals:
//   https://www.visitsingapore.com/whats-happening/all-happenings/festivals/chinese-new-year/ (Chinese New Year 2027; Street Light Up in Chinatown)
//   https://www.visitsingapore.com/content/dam/desktop/global/about-singapore/traveller-information/52-weekends-eguide-2020.pdf (Chinatown light-up along Eu Tong Sen Street, New Bridge Road and South Bridge Road; festive street bazaar)
//   https://www.timeanddate.com/holidays/singapore/2027 (Chinese New Year 6–7 Feb 2027; Hari Raya Puasa 10 Mar 2027 tentative; Deepavali 28 Oct 2027)
//   https://www.visitsingapore.com/en_my/festivals-events-singapore/cultural-festivals/hari-raya-aidilfitri/ (Geylang Serai light-up and bazaar during the fasting month; page shows 2022 dates)
//   https://www.visitsingapore.com/whats-happening/all-happenings/festivals/deepavali/ (Deepavali 2026: Little India bazaars, street light-ups, cultural performances)
// - discover:
//   https://en.wikipedia.org/wiki/Singapore (“an island country and city-state … off the southern tip of the Malay Peninsula”; multicultural population, 2023: 74.3% Chinese, 13.5% Malay, 9.0% Indian)
//   https://en.wikipedia.org/wiki/Marina_Bay_Sands
//   https://en.wikipedia.org/wiki/Gardens_by_the_Bay
//   https://en.wikipedia.org/wiki/Sentosa
//   https://en.wikipedia.org/wiki/Joo_Chiat_Road (known for Peranakan shophouses; Singapore’s first Heritage Town, 2011)
//   https://www.ura.gov.sg/conservation/find-a-building/conservation-portal/jooch-00402/ (Koon Seng Road, Joo Chiat Conservation Area)
// - accent:
//   https://en.wikipedia.org/wiki/Vanda_%27Miss_Joaquim%27 (Singapore’s national flower, proclaimed 15 April 1981; rosy-violet petals, violet-rose lip)
//   Contrast computed locally with the WCAG 2.1 relative-luminance formula.
// Accent: From the purple-pink Vanda Miss Joaquim, the orchid hybrid that is Singapore’s national flower, with a soft orchid-pink tint for text over dark photos (no flag or emblem used). Contrast: #A3267F on #FBF8F3 = 6.31:1; #F2A7D8 on #052943 = 8.04:1 (WCAG 2.1 relative-luminance formula).
// Photos: scripts/destination-photos/singapore.json (credits in public/images/destinations/singapore/CREDITS.md).
import { BUSINESS, importantInfo, whyBook } from './shared';
import type { DestinationConfig } from './types';

// orchid petal line: A single-stroke line of small open orchids, after the Vanda Miss Joaquim: a thin flat baseline that lifts into a simple flower (two rounded upper petals as loop
const MOTIF = `<svg xmlns="http://www.w3.org/2000/svg" width="72" height="24" viewBox="0 0 72 24" fill="none" stroke="#A3267F" stroke-opacity=".16" stroke-width="1" stroke-linejoin="round"><path d="M36 12c-2-4-2-8 0-10 2 2 2 6 0 10zM36 12c4-2 8-2 10 0-2 2-6 2-10 0zM36 12c-4-2-8-2-10 0 2 2 6 2 10 0zM36 12c-3 3-4 7-3 9 3-1 4-5 3-9zM36 12c3 3 4 7 3 9-3-1-4-5-3-9z"/></svg>`;

export const singapore: DestinationConfig = {
  slug: 'singapore',
  name: 'Singapore',
  region: 'South-East Asia',
  heading: { accentWords: 'tours & trips', year: '2026–27' },
  heroIntro: 'Marina Bay’s skyline, the Supertrees of Gardens by the Bay, Sentosa’s beaches and the hawker food of Chinatown and Little India, planned by Singapore specialists and fully customisable.',
  searchWords: ['Marina Bay', 'Sentosa', 'Family', 'Honeymoon', 'Gardens by the Bay'],
  askExample: 'e.g. Can we add two nights on Sentosa and travel in March?',
  hero: { image: 'hero', mobileImage: 'hero-mobile' },
  bestTime: 'Feb – Apr',
  currency: 'Singapore Dollar (S$)',
  ...BUSINESS,
  places: {
    'Marina Bay': { blurb: 'Singapore’s waterfront: the Marina Bay Sands SkyPark observation deck, the Merlion, the Helix Bridge and the Spectra light-and-water show each evening.', image: 'hero' },
    'Gardens by the Bay': { blurb: '105 hectares of gardens beside Marina Bay, with the Supertree Grove and its OCBC Skyway walkway, and the Flower Dome and Cloud Forest glasshouses.', image: 'mosaic-2' },
    Chinatown: { blurb: 'Restored shophouses around Pagoda Street, the Sri Mariamman Temple, Singapore’s oldest Hindu temple, and hawker stalls at the Chinatown Complex.' },
    'Little India': { blurb: 'Centred on Serangoon Road, with the Tekka Centre’s market and food stalls, the Sri Veeramakaliamman Temple and street light-ups for Deepavali.' },
    Sentosa: { blurb: 'A resort island linked to the city by road, monorail, boardwalk and cable car, with Universal Studios Singapore and the Siloso, Palawan and Tanjong beaches.' },
    'Jewel Changi': { blurb: 'A garden-filled complex at Changi Airport built around the 40-metre Rain Vortex indoor waterfall, easy to visit on arrival or before your flight home.', image: 'mosaic-1' },
  },
  mapCities: ['Marina Bay', 'Gardens by the Bay', 'Chinatown', 'Little India', 'Sentosa', 'Jewel Changi'],
  discover: {
    intro: [
      'Singapore is a small island city-state off the southern tip of the Malay Peninsula, where Chinese, Malay and Indian cultures meet. In a few days you can see a modern waterfront skyline, heritage quarters, tropical gardens and Sentosa’s beaches, and eat at hawker centres in between.',
      'Most trips start at Marina Bay, with the Marina Bay Sands SkyPark, the Merlion and the evening Spectra light-and-water show, then cross to Gardens by the Bay for the Supertree Grove and its glasshouse domes. Families spend a day or two on Sentosa for Universal Studios Singapore and the beaches, while Chinatown, Little India and Joo Chiat’s Peranakan houses show older Singapore.',
      'Every AsiaTripKart Singapore trip is built by our specialists and can be changed: pick your hotel area, add nights on Sentosa, switch to private transfers, or time your visit for Chinese New Year in January or February, or Deepavali in October or November.',
    ],
    mosaic: [
      { image: 'mosaic-1', label: 'Jewel Changi Airport' },
      { image: 'mosaic-2', label: 'Gardens by the Bay' },
      { image: 'mosaic-3', label: 'Joo Chiat shophouses' },
    ],
  },
  bestTimeByMonth: [
    { month: 'Jan', level: 'good', temp: '31°', note: 'Wet early, drier late Jan' },
    { month: 'Feb', level: 'peak', temp: '32°', note: 'Driest month of the year' },
    { month: 'Mar', level: 'peak', temp: '32°', note: 'Hot; Hari Raya Puasa' },
    { month: 'Apr', level: 'peak', temp: '32°', note: 'Hottest; afternoon storms' },
    { month: 'May', level: 'good', temp: '32°', note: 'Hot; afternoon storms' },
    { month: 'Jun', level: 'good', temp: '32°', note: 'SW monsoon, short showers' },
    { month: 'Jul', level: 'good', temp: '31°', note: 'Short afternoon showers' },
    { month: 'Aug', level: 'good', temp: '31°', note: 'National Day, 9 Aug' },
    { month: 'Sep', level: 'good', temp: '32°', note: 'Short showers, some squalls' },
    { month: 'Oct', level: 'good', temp: '32°', note: 'Wetter; Deepavali (2027)' },
    { month: 'Nov', level: 'rainy', temp: '31°', note: 'One of the wettest months' },
    { month: 'Dec', level: 'rainy', temp: '31°', note: 'Wettest month; monsoon rain' },
  ],
  bestTimeTips: [
    { title: 'Feb – Apr: driest and most festive', body: 'February is Singapore’s driest month, in the dry phase of the north-east monsoon. March and April are the hottest months, with highs around 32° and afternoon thunderstorms; Chinese New Year (6 February 2027) lights up Chinatown.' },
    { title: 'May – Oct: hot with short showers', body: 'Highs stay around 31–32°. The south-west monsoon (June to September) brings short afternoon showers or thunderstorms and occasional early-morning squalls; National Day is on 9 August and Deepavali on 28 October 2027.' },
    { title: 'Nov – Jan: wettest months', body: 'The wet phase of the north-east monsoon brings Singapore’s heaviest rain, December being the wettest month, sometimes with long spells of continuous rain. Indoor sights like Jewel Changi and the Gardens by the Bay domes make easy back-ups.' },
  ],
  whyBook: whyBook('Singapore’s neighbourhoods, food and seasons'),
  faq: [
    { q: 'Do Indian passport holders need a visa for Singapore?', a: 'Singapore’s entry rules for Indian travellers change from time to time, so we don’t publish a fixed rule here. Our visa desk confirms the current requirement for your dates when you enquire, and trips marked “Visa” include the paperwork.' },
    { q: 'What is the best time to visit Singapore?', a: 'February to April is the most comfortable time: February is the driest month, and March and April are hot with afternoon storms. Singapore is warm all year, with highs of about 31–32°C; May to October brings short showers, and November to January is the wettest season.' },
    { q: 'How much does a Singapore trip cost from India?', a: 'Every Singapore trip is planned to your dates and budget: tell us what you want and we’ll send a free quote with hotels, transfers and sightseeing priced.' },
    { q: 'What is included in a Singapore package?', a: 'Each quote lists exactly what it covers: hotels with breakfast, airport transfers, the sightseeing you choose (such as Gardens by the Bay, Sentosa or Universal Studios Singapore) and, where marked, meals, visa assistance or a tour manager. Flights, personal expenses and tips are not included unless stated.' },
    { q: 'Can I change the hotels or add nights?', a: 'Yes. Every Singapore trip is built to order: choose your hotel area and category, add or remove nights, switch to private transfers or add experiences like the Marina Bay Sands SkyPark, a night on Sentosa or a stop at Jewel Changi before your flight.' },
  ],
  importantInfo: importantInfo('Chinese New Year, school holidays, Christmas, New Year'),
  seasonalBanners: [],
  styles: ['family', 'honeymoon', 'luxury', 'customisable', 'budget'],
  buildYourOwnImage: 'mosaic-3',
  callbackImage: 'mosaic-2',
  accent: {
    color: '#A3267F',
    onDark: '#F2A7D8',
    motif: { name: 'orchid petal line', svg: MOTIF, size: 24 },
    heroShade: 0.45,
    effect: 'twinkle',
  },
  // "Merlion red": the red of Singapore's flag, with a warm gold: the standard page recoloured (theme.layout 'standard':
  // same sections, same order, same sizes), the cover band and facts strip included. It takes over from the orchid
  // accent above (the theme redefines --dest-accent and turns the heading motif off, theme.ts). Contrast (WCAG 2.1):
  // #A81E32 on white 7.27:1, on the page #FFFCFC 7.18:1, on the tint #FCEFF1 6.42:1; white on #A81E32 7.27:1 and on
  // #7A1223 10.79:1; #2A1B0C on the gold #FFD27A 13.1:1; gold on #7A1223 7.6:1 and on #A81E32 5.1:1. The gold is never
  // text on white or the pale page. Text #2A171A (17.1:1 on the page), muted #6B585B (6.5:1).
  theme: {
    primary: '#A81E32', primaryDark: '#7A1223', accent: '#FFD27A', accentInk: '#2A1B0C', tint: '#FCEFF1', tintLine: '#F2D0D5', onPrimary: '#FFFFFF',
    pageBg: '#FFFCFC', ink: '#2A171A', muted: '#6B585B', line: '#EFE2E4', layout: 'standard', cover: true,
    // The facts strip's labels in the primary and its border in the tint line.
    factsInPrimary: true,
    // The "New Singapore trips are being added" box's dashed border in the tint line.
    emptyInTintLine: true,
    // Headings (the cover title, section and block headings) in Plus Jakarta Sans, 600, upright, letter-spacing -0.01em.
    headingFont: 'plus-jakarta-sans',
  },
  seo: {
    title: 'Singapore Tour Packages 2026–27: Marina Bay, Sentosa, Gardens by the Bay & More',
    description: 'Plan a Singapore trip from India: Marina Bay, the Supertrees of Gardens by the Bay, Sentosa and Universal Studios, built to your dates by our specialists.',
    ogTitle: 'Singapore tours & trips 2026–27',
    ogDescription: 'Marina Bay, Gardens by the Bay and Singapore’s neighbourhoods, planned by specialists and fully customisable.',
  },
  analytics: { page: 'singapore', callbackKey: 'atk:singapore-callback' },
};
