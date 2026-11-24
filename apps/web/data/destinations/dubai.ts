// Dubai (a city and emirate; the map shows the UAE). Packages, counts and prices come from the catalogue
// (lib/content.ts, country "Dubai UAE"); nothing here is a price or a count. Facts and their sources:
// - Monthly temperatures = mean daily maximum at Dubai International Airport, NOAA 1991–2020 normals, rounded
//   (Jan 24.4 … Aug 41.9): https://en.wikipedia.org/wiki/Climate_of_Dubai
// - Best time Nov–Mar: https://www.visitdubai.com/en/articles/winter-in-dubai-highlights ,
//   https://www.visitdubai.com/en/articles/dubai-in-january-weather-guide , https://www.visitdubai.com/en/summer-in-dubai
// - Currency UAE dirham (AED): https://u.ae/en/information-and-services/finance-and-investment/the-uae-national-currency ;
//   new dirham symbol (March 2025, not yet in fonts, so "AED" is shown): https://centralbank.ae/media/ckkp3s3f/cbuae-unveils-new-dirham-symbol-en.pdf
// - Dubai Shopping Festival 4 Dec 2026 – 17 Jan 2027: https://www.wam.ae/en/article/c36ot7t-dubai-shopping-festival-launch-32nd-edition-4th ;
//   Global Village Season 31 opens 14 Oct 2026: https://www.khaleejtimes.com/dubai-global-village-open-october-14-season-31 ;
//   Dubai Summer Surprises from 2 Jul: https://www.wam.ae/en/article/c0wj04r-29th-dubai-summer-surprises-kick-off-2nd-july
// - Places: https://www.visitdubai.com/en/places-to-visit/burj-khalifa , https://www.visitdubai.com/en/places-to-visit/abra-creek-crossing ,
//   https://en.wikipedia.org/wiki/Burj_Al_Arab , https://en.wikipedia.org/wiki/Sharjah , https://en.wikipedia.org/wiki/Abu_Dhabi ,
//   https://en.wikipedia.org/wiki/Hatta,_United_Arab_Emirates , https://en.wikipedia.org/wiki/Dubai_Desert_Conservation_Reserve
// - Map coordinates: the Wikipedia pages above (scripts/destination-maps.json).
// - The cost FAQ doesn't call flights optional: the catalogue's Dubai package includes flights.
// Photos: scripts/destination-photos/dubai.json (credits in public/images/destinations/dubai/CREDITS.md).
import { BUSINESS, importantInfo } from './shared';
import type { DestinationConfig } from './types';

// Lattice screen: a diamond lattice with a small open diamond at each crossing, after the carved screens and
// wind-tower openings of the old Creek houses (one 24 × 24 tile, repeated). No calligraphy or religious symbols.
const LATTICE = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#0A4796" stroke-opacity=".14" stroke-width="1"><path d="M0 12L12 0L24 12L12 24Z"/><path d="M12 9l3 3-3 3-3-3z"/></svg>`;

export const dubai: DestinationConfig = {
  slug: 'dubai',
  name: 'Dubai',
  catalogCountry: 'Dubai UAE',
  jsonLdCountry: 'United Arab Emirates',
  region: 'Middle East',
  heading: { accentWords: 'tours & trips', year: '2026–27' },
  heroIntro:
    'The Burj Khalifa and Downtown, souks and abra rides on Dubai Creek, Jumeirah’s beaches and an evening in the desert dunes, planned by Dubai specialists and fully customisable.',
  // The catalogue trip (city + desert) on its own photos: Dubai Creek (lead), the desert, the Burj Khalifa.
  packagePhotos: { 'dubai-city-desert-getaway': ['mosaic-2', 'mosaic-3', 'mosaic-1'] },
  searchWords: ['Burj Khalifa', 'Desert safari', 'Family', 'Luxury', 'Dubai Creek'],
  askExample: 'e.g. Can we add a day in Abu Dhabi and travel over New Year?',
  hero: { image: 'hero', mobileImage: 'hero-mobile' },
  bestTime: 'Nov – Mar',
  currency: 'UAE Dirham (AED)',
  ...BUSINESS,
  places: {
    Dubai: { blurb: 'The UAE’s largest city: the Burj Khalifa in Downtown, Jumeirah’s beaches, and gold and spice souks either side of the historic Dubai Creek.', image: 'mosaic-2' },
    Sharjah: { blurb: 'Dubai’s neighbouring emirate and the UAE’s cultural capital, with museums of Islamic art, heritage and science around its restored old town.' },
    'Abu Dhabi': { blurb: 'The UAE’s capital and a popular day trip from Dubai, for the Sheikh Zayed Grand Mosque and the Louvre Abu Dhabi on Saadiyat Island.' },
    Hatta: { blurb: 'A Dubai exclave in the Hajar Mountains, about 134 km east of the city, known for kayaking on Hatta Dam and its restored heritage village.' },
    'Desert reserve': { blurb: 'The Dubai Desert Conservation Reserve: a 225 km² protected area of red dunes, about 5% of the emirate, home to the UAE’s largest free-roaming herd of Arabian oryx.', image: 'mosaic-3' },
  },
  mapName: 'the UAE',
  mapCities: ['Dubai', 'Sharjah', 'Abu Dhabi', 'Hatta', 'Desert reserve'],
  discover: {
    intro: [
      'Dubai packs a lot into a few days: the Burj Khalifa, the world’s tallest building, in Downtown; beaches and the sail-shaped Burj Al Arab along Jumeirah; and the old trading quarter on Dubai Creek, where wind-tower houses, souks and one-dirham abra crossings survive.',
      'Most trips mix the city with the desert. Spend your days in Downtown and Dubai Marina, the Gold and Spice Souks in Deira and the Al Fahidi Historical Neighbourhood, then head out to the dunes for an evening desert safari. Families add theme parks and water parks, luxury travellers choose a beach resort on Palm Jumeirah, and many add a day trip to Abu Dhabi.',
      'Every AsiaTripKart package is built by our Dubai specialists and can be changed: upgrade your hotel, add a night, go private for the desert safari, or time your trip for the Dubai Shopping Festival in December and January or Global Village’s winter season.',
    ],
    mosaic: [
      { image: 'mosaic-1', label: 'Burj Khalifa, Downtown Dubai' },
      { image: 'mosaic-2', label: 'Dubai Creek' },
      { image: 'mosaic-3', label: 'Desert near Dubai' },
    ],
  },
  bestTimeByMonth: [
    { month: 'Jan', level: 'peak', temp: '24°', note: 'Mildest; Shopping Festival' },
    { month: 'Feb', level: 'peak', temp: '26°', note: 'Sunny, the odd shower' },
    { month: 'Mar', level: 'peak', temp: '29°', note: 'Warm days, beach weather' },
    { month: 'Apr', level: 'good', temp: '34°', note: 'Getting hot; shoulder month' },
    { month: 'May', level: 'good', temp: '38°', note: 'Hot; plan indoor afternoons' },
    { month: 'Jun', level: 'hot', temp: '40°', note: 'Very hot; summer deals' },
    { month: 'Jul', level: 'hot', temp: '42°', note: 'Dubai Summer Surprises' },
    { month: 'Aug', level: 'hot', temp: '42°', note: 'Hottest month; go indoors' },
    { month: 'Sep', level: 'hot', temp: '40°', note: 'Still very hot' },
    { month: 'Oct', level: 'good', temp: '36°', note: 'Global Village reopens' },
    { month: 'Nov', level: 'peak', temp: '31°', note: 'Pleasant; season begins' },
    { month: 'Dec', level: 'peak', temp: '27°', note: 'Festive peak: book early' },
  ],
  bestTimeTips: [
    { title: 'Nov – Mar: peak season', body: 'Sunny days of about 24–31°C and cooler evenings, ideal for the beach and the desert. This is the busiest time, especially over Christmas, New Year and the Dubai Shopping Festival, so book ahead.' },
    { title: 'Apr, May & Oct: hot shoulder months', body: 'Daytime highs in the mid-to-high 30s, so mornings and evenings are best for sightseeing. Global Village opens for its new season in October.' },
    { title: 'Jun – Sep: summer heat', body: 'Highs of around 40°C or more. Plan malls, museums and water parks for the afternoon and take the desert safari in the cooler early morning or evening; Dubai Summer Surprises brings sales in July and August.' },
  ],
  // No "Why book Dubai with AsiaTripKart" section on this page (owner's choice): an empty list leaves it out, and the
  // section bar drops its tab because the section is not there.
  whyBook: [],
  faq: [
    { q: 'Do Indian passport holders need a visa for Dubai?', a: 'The UAE’s entry rules for Indian travellers change from time to time, so we don’t publish a fixed rule here. Our visa desk confirms the current requirement for your dates when you enquire, and packages marked “Visa” include the paperwork.' },
    { q: 'What is the best time to visit Dubai?', a: 'November to March is the most popular time: sunny days of about 24–31°C and pleasant evenings, ideal for the beach and the desert. April, May and October are hot shoulder months, and June to September is very hot (around 40°C), when sightseeing moves indoors and summer deals run across the city.' },
    { q: 'How much does a Dubai trip cost from India?', a: 'Our Dubai packages start from {minPrice} per person on twin sharing. Each package lists exactly what that price covers, including whether flights are included, so you can compare like for like or ask us to add or remove flights.' },
    { q: 'What is included in a Dubai package?', a: 'Each package lists exactly what it covers: hotels with breakfast, airport transfers, the sightseeing in the itinerary such as the desert safari and, where marked, meals, flights or visa assistance. Personal expenses and tips are not included unless stated.' },
    { q: 'Can I change the hotels or add nights?', a: 'Yes. Every package can be customised: change hotel category, add or remove nights, switch to private transfers or add experiences like a dhow dinner cruise on Dubai Creek or a day trip to Abu Dhabi.' },
  ],
  importantInfo: importantInfo('Christmas, New Year, the Dubai Shopping Festival'),
  seasonalBanners: [],
  styles: ['family', 'luxury', 'honeymoon', 'customisable', 'budget', 'adventure'],
  buildYourOwnImage: 'mosaic-3',
  callbackImage: 'mosaic-1',
  // "Let us help you decide": the Dubai skyline across the sea at dusk behind the block.
  leadImage: 'help-bg',
  accent: {
    // Gulf blue (the theme's primary): 8.77:1 on the page #FFFDF8. Sunset gold on dark: 8.00:1 on #06336E.
    color: '#0A4796',
    onDark: '#FFC857',
    motif: { name: 'lattice screen', svg: LATTICE, size: 24 },
  },
  // Page theme, top to bottom (cover and facts strip included), with colours taken from the cover poster: gulf blue (a
  // little darker than the poster's letters), sunset gold and pale sky, on a warm white page; Reem Kufi for headings,
  // star ornaments and pointed arches. Contrast (WCAG 2.1): white on #0A4796 8.92:1 and on #06336E 12.31:1; #0A4796 on
  // the page #FFFDF8 8.77:1, on white 8.92:1 and on the tint #EEF6FE 8.18:1; gold #FFC857 on #0A4796 5.80:1 and on
  // #06336E 8.00:1, so small gold labels are fine on the blue blocks; #14263B on the gold 9.96:1. Gold on white is
  // 1.54:1, so gold is never text on a light ground (the primary is used there).
  theme: {
    primary: '#0A4796', primaryDark: '#06336E', accent: '#FFC857', accentInk: '#14263B', tint: '#EEF6FE', onPrimary: '#FFFFFF',
    tintLine: '#CADFF6', pageBg: '#FFFDF8', headingFont: 'reem-kufi', cover: true, ornament: 'star',
  },
  resultsHeading: { title: 'Choose your', accent: 'journey' },
  // "One city, three worlds" (after the trips, in place of Discover): three photos made as a set for these arch cards.
  worlds: {
    title: 'One city,',
    accent: 'three worlds',
    cards: [
      { name: 'The city', line: 'Burj Khalifa and Downtown', image: 'world-city' },
      { name: 'The creek', line: 'Souks and abra boats', image: 'world-creek' },
      { name: 'The desert', line: 'Dunes at sunset', image: 'world-desert' },
    ],
  },
  // "Dubai's best-loved places": lines from the place blurbs above, each tile on a photo of its own place: Dubai Marina,
  // Al Noor Mosque (Sharjah), the Sheikh Zayed Grand Mosque (Abu Dhabi), Hatta Dam, and an Arabian oryx in the Dubai
  // Desert Conservation Reserve (scripts/destination-photos/dubai.json, credits in CREDITS.md).
  placeTiles: {
    Dubai: { line: 'Downtown, Jumeirah’s beaches and the Creek', image: 'place-dubai-marina' },
    Sharjah: { line: 'The UAE’s cultural capital', image: 'place-sharjah' },
    'Abu Dhabi': { line: 'The Grand Mosque and the Louvre', image: 'place-abu-dhabi' },
    Hatta: { line: 'Kayaking on Hatta Dam', image: 'place-hatta' },
    'Desert reserve': { line: 'Red dunes and Arabian oryx', image: 'place-desert-reserve' },
  },
  seo: {
    title: 'Dubai Tour Packages 2026–27: Burj Khalifa, Dubai Creek, Desert & More',
    description: 'Dubai trips from India: the Burj Khalifa, Dubai Creek’s souks and a desert safari, with family and luxury options. Planned by specialists, fully customisable.',
    ogTitle: 'Dubai tours & trips 2026–27',
    ogDescription: 'The Burj Khalifa, Dubai Creek and a desert evening, planned by Dubai specialists and fully customisable.',
  },
  analytics: { page: 'dubai', callbackKey: 'atk:dubai-callback' },
};
