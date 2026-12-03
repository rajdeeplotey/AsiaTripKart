// Kerala. Packages, counts and prices come from the catalogue (lib/content.ts, country "Kerala India"); nothing here is a
// price or a count. Facts and their sources (research notes, 2026-11-18):
// - bestTime:
//   https://www.keralatourism.org/faq/20-things-to-know-before-you-visit-kerala (Kerala Tourism, Govt of Kerala: “Peak Season: November to February”; “October to February is the best time for houseboat cruises”; “Monsoon Season: June to August”; “March to May and June to September are ideal for budget travellers”)
//   https://www.keralatourism.org/destination/ashtamudi-backwaters/426/ (destination pages recommend October to March)
//   lib/content.ts already lists Kerala bestMonths [10, 11, 12, 1, 2, 3], which matches “Oct – Mar”.
// - currency:
//   https://en.wikipedia.org/wiki/Indian_rupee (Indian rupee, sign ₹, ISO INR, issued by the Reserve Bank of India)
// - bestTimeByMonth:
//   https://en.wikipedia.org/wiki/Kochi (climate table: Kochi, Cochin International Airport, 1991–2020, source India Meteorological Department). temp column = mean daily maximum, rounded: Jan 33.7, Feb 34.6, Mar 34.8, Apr 34.4, May 33.2, Jun 30.7, Jul 30.0, Aug 30.2, Sep 30.9, Oct 31.8, Nov 32.6, Dec 32.9 °C. Rainfall mm (rainy days): Jan 1.8 (0.3), Feb 14.5 (0.9), Mar 39.5 (2.4), Apr 116.0 (6.8), May 225.4 (10.6), Jun 595.8 (22.9, wettest), Jul 571.0 (23.6), Aug 458.3 (17.9), Sep 358.8 (16.1), Oct 343.2 (13.8), Nov 175.9 (7.4), Dec 53.4 (2.2).
//   https://en.wikipedia.org/wiki/Munnar (climate table, Climate-Data.org, 1,461 m: mean daily max 21.8–25.6 °C all year; used only for the ‘cool/mild hills’ notes, not the temp column)
//   https://www.keralatourism.org/faq/20-things-to-know-before-you-visit-kerala (peak Nov–Feb; houseboats Oct–Feb; monsoon)
//   https://www.timeanddate.com/holidays/india/onam (Onam: 26 Aug 2026, 12 Sep 2027)
//   https://en.wikipedia.org/wiki/Nehru_Trophy_Boat_Race (second Saturday of August)
// - bestTimeTips:
//   https://www.keralatourism.org/faq/20-things-to-know-before-you-visit-kerala
//   https://en.wikipedia.org/wiki/Kochi (IMD table: Jun 595.8 mm and Jul 571.0 mm are the wettest months; April showers 116 mm)
//   https://en.wikipedia.org/wiki/Munnar (hill temperatures)
//   https://en.wikipedia.org/wiki/Nehru_Trophy_Boat_Race (Punnamada Lake, second Saturday of August)
//   https://en.wikipedia.org/wiki/Onam (Chingam, overlaps August–September)
// - faq:
//   Permits answer: wording given by the site owner (domestic destination; no visa for Indian citizens).
//   https://www.keralatourism.org/faq/20-things-to-know-before-you-visit-kerala (best-time answer)
//   Cost answer uses {minPrice} only; no number invented.
// - mapCities:
//   https://en.wikipedia.org/wiki/Munnar (10.08917, 77.05972)
//   https://en.wikipedia.org/wiki/Kumily (Thekkady pin = Kumily town, 9.61667, 77.15000; Kumily is the town next to Thekkady and the Periyar Tiger Reserve, and its panchayat includes Thekkady village. Wikipedia’s Thekkady article gives only a rounded 9.533, 77.200, which falls inside the reserve.)
//   https://en.wikipedia.org/wiki/Alappuzha (infobox 9.49, 76.33)
//   https://en.wikipedia.org/wiki/Fort_Kochi (Kochi pin = Fort Kochi, 9.9658, 76.2421, where the Chinese fishing nets are; Kochi city infobox is 9.931194, 76.267306)
//   https://en.wikipedia.org/wiki/Varkala (8.7432986, 76.6968401)
//   https://en.wikipedia.org/wiki/Kovalam (8.4004, 76.9787)
// - places:
//   https://en.wikipedia.org/wiki/Munnar (elevation ~1,532 m infobox / ‘around 1,600 m’ lead; tea estates; Eravikulam National Park to the north; Nilgiri tahr)
//   https://en.wikipedia.org/wiki/Thekkady (Periyar Tiger Reserve, Periyar Lake formed by the Mullaperiyar Dam, boating, trekking, jeep safaris; pepper, cardamom, cinnamon, nutmeg, ginger, clove)
//   https://en.wikipedia.org/wiki/Kumily
//   https://en.wikipedia.org/wiki/Alappuzha (backwaters, houseboats, flanked by Vembanad Lake, ‘Venice of the East’)
//   https://en.wikipedia.org/wiki/Fort_Kochi (Chinese fishing nets, St Francis Church, Mattancherry, Paradesi Synagogue, Mattancherry Palace)
//   https://en.wikipedia.org/wiki/Varkala (cliffs designated a National Geological Monument by the Geological Survey of India; Papanasam beach; ~50 km from Thiruvananthapuram)
//   https://en.wikipedia.org/wiki/Kovalam (three beaches; Vizhinjam Lighthouse above Lighthouse Beach; 12.6 km south-east of Thiruvananthapuram city centre)
// - festivals:
//   https://en.wikipedia.org/wiki/Onam (Chingam, Aug–Sep; pookkalam flower carpet; sadya served on plantain leaves; vallamkali snake-boat races)
//   https://www.timeanddate.com/holidays/india/onam (26 Aug 2026; 12 Sep 2027)
//   https://en.wikipedia.org/wiki/Nehru_Trophy_Boat_Race (second Saturday of August, Punnamada Lake near Alappuzha, chundan vallam over 30 m long)
//   https://en.wikipedia.org/wiki/Kochi-Muziris_Biennale (6th edition 12 Dec 2025 – 31 Mar 2026; held roughly every two years; 7th opens Dec 2027; venues across Kochi)
//   Thrissur Pooram deliberately left out: its central spectacle is decorated captive elephants.
// - discover:
//   https://en.wikipedia.org/wiki/Munnar
//   https://en.wikipedia.org/wiki/Thekkady
//   https://en.wikipedia.org/wiki/Alappuzha
//   https://en.wikipedia.org/wiki/Fort_Kochi
//   https://en.wikipedia.org/wiki/Onam
//   https://en.wikipedia.org/wiki/Nehru_Trophy_Boat_Race
// - accent:
//   https://en.wikipedia.org/wiki/Mundum_Neriyathum (white or cream handwoven cotton with ‘a broad zari border known as kasavu’, gold or golden-coloured)
//   Contrast computed locally with the WCAG 2.1 relative-luminance formula.
// Accent: Marigold garlands and the gold kasavu border of Kerala’s handwoven mundu and sari, darkened to a deep amber so it works as text. Contrast: #A65A00 on #FBF8F3 = 4.85:1; #F4B23A on #052943 = 8.03:1 (WCAG 2.1 relative-luminance formula).
// Photos: scripts/destination-photos/kerala.json (credits in public/images/destinations/kerala/CREDITS.md).
import { BUSINESS, importantInfo, whyBook } from './shared';
import type { DestinationConfig } from './types';

// kasavu border line: The kasavu is the gold zari band woven along the edge of Kerala’s white or cream handloom mundum neriyathum and sari. Drawn as a thin gold border: two parallel 
const MOTIF = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="12" viewBox="0 0 32 12" fill="none" stroke="#A65A00" stroke-opacity=".22" stroke-width="1"><path d="M0 3h32M0 9h32"/><path d="M16 4l2 2-2 2-2-2z"/></svg>`;

export const kerala: DestinationConfig = {
  slug: 'kerala',
  name: 'Kerala',
  catalogCountry: 'Kerala India',
  jsonLdCountry: 'India',
  region: 'India',
  heading: { accentWords: 'tours & trips', year: '2026–27' },
  heroIntro: 'Tea estates in the Munnar hills, a boat ride on Periyar Lake at Thekkady and a houseboat on the Alleppey backwaters, planned by Kerala specialists and fully customisable.',
  packagePhotos: { 'kerala-backwaters-hills': ['mosaic-1', 'mosaic-3', 'mosaic-2'] },
  searchWords: ['Munnar', 'Alleppey houseboat', 'Honeymoon', 'Family', 'Munnar + Alleppey'],
  askExample: 'e.g. Can we add a night in Kochi and stay on a houseboat in December?',
  hero: { image: 'hero', mobileImage: 'hero-mobile' },
  bestTime: 'Oct – Mar',
  currency: 'Indian Rupee (₹)',
  ...BUSINESS,
  visaForIndians: 'Not needed',
  places: {
    Munnar: { blurb: 'A Western Ghats hill station at about 1,500 m, ringed by tea estates, with Eravikulam National Park, home of the Nilgiri tahr, just to the north.', image: 'mosaic-1' },
    Thekkady: { blurb: 'Gateway to Periyar Tiger Reserve: boat rides on Periyar Lake, forest treks and spice gardens of cardamom, pepper and cinnamon around Kumily.', image: 'mosaic-2' },
    Alleppey: { blurb: 'Alappuzha, on the edge of Vembanad Lake, is Kerala’s houseboat country: canals and backwaters lined with coconut palms, best seen on an overnight cruise.', image: 'mosaic-3' },
    Kochi: { blurb: 'Kerala’s port city: Fort Kochi’s Chinese fishing nets and St Francis Church, Mattancherry Palace and the Paradesi Synagogue.', image: 'hero' },
    Varkala: { blurb: 'A beach town about 50 km north of Thiruvananthapuram, where sea cliffs, a National Geological Monument, rise above Papanasam beach.' },
    Kovalam: { blurb: 'Three beaches about 13 km south-east of Thiruvananthapuram, with the Vizhinjam lighthouse standing above Lighthouse Beach.' },
  },
  mapCities: ['Munnar', 'Thekkady', 'Alleppey', 'Kochi', 'Varkala', 'Kovalam'],
  discover: {
    intro: [
      'Kerala runs along India’s south-west coast, between the Arabian Sea and the Western Ghats: tea-covered hills inland, forest and spice gardens around Periyar, and a long chain of backwaters, lakes and canals just behind the coast, with beaches from Kochi down to Kovalam.',
      'A classic first trip climbs to Munnar, a hill station of tea estates at about 1,500 m. From there the road drops to Thekkady for a boat ride on Periyar Lake inside the tiger reserve and a walk through cardamom and pepper gardens, before a houseboat stay on the Alleppey backwaters and Vembanad Lake. Fort Kochi, Varkala and Kovalam are easy additions.',
      'Every AsiaTripKart package is built by our Kerala specialists and can be changed: swap a hotel, add a night, upgrade your houseboat, or time your trip for Onam in August or September, or for the Nehru Trophy snake-boat race in August.',
    ],
    mosaic: [
      { image: 'mosaic-1', label: 'Tea estates, Munnar' },
      { image: 'mosaic-2', label: 'Periyar Lake, Thekkady' },
      { image: 'mosaic-3', label: 'Backwaters houseboat' },
    ],
  },
  bestTimeByMonth: [
    { month: 'Jan', level: 'peak', temp: '34°', note: 'Dry and clear; cool Munnar' },
    { month: 'Feb', level: 'peak', temp: '35°', note: 'Dry; houseboat season' },
    { month: 'Mar', level: 'good', temp: '35°', note: 'Hot coast, mild hills' },
    { month: 'Apr', level: 'good', temp: '34°', note: 'Hot; first thunder showers' },
    { month: 'May', level: 'rainy', temp: '33°', note: 'Pre-monsoon storms' },
    { month: 'Jun', level: 'rainy', temp: '31°', note: 'Monsoon arrives; wettest' },
    { month: 'Jul', level: 'rainy', temp: '30°', note: 'Heavy rain, very green' },
    { month: 'Aug', level: 'rainy', temp: '30°', note: 'Nehru Trophy boat race' },
    { month: 'Sep', level: 'rainy', temp: '31°', note: 'Onam 12 Sep 2027' },
    { month: 'Oct', level: 'good', temp: '32°', note: 'Showers; season starts' },
    { month: 'Nov', level: 'peak', temp: '33°', note: 'Rains ease, hills fresh' },
    { month: 'Dec', level: 'peak', temp: '33°', note: 'Peak: book early for Xmas' },
  ],
  bestTimeTips: [
    { title: 'Nov – Feb: peak season', body: 'Kerala Tourism calls November to February the peak season and October to February the best time for a houseboat cruise: dry, warm days on the coast and cool mornings in Munnar. Book early for Christmas and New Year.' },
    { title: 'Mar – May: hot on the coast', body: 'Kochi and the backwaters are hot and humid, while Munnar and Thekkady stay mild. Thunder showers build from April, and prices are lower than in peak season.' },
    { title: 'Jun – Sep: monsoon', body: 'Heavy rain turns the hills and backwaters deep green and brings the year’s best hotel prices; June and July are the wettest months. Onam and the Nehru Trophy Boat Race on Punnamada Lake fall in August or September.' },
  ],
  whyBook: whyBook('Kerala’s hills, backwaters and seasons'),
  faq: [
    { q: 'Do I need any permits or documents to visit Kerala?', a: 'Indian citizens don’t need a visa or permit for the places on our Kerala trips. Carry a government photo ID; hotels ask for it at check-in.' },
    { q: 'What is the best time to visit Kerala?', a: 'October to March is the most popular time, and November to February is the peak season: dry, warm days on the coast and cool air in Munnar, ideal for a houseboat stay. March to May is hot on the coast but mild in the hills, and June to September is the monsoon, when everything is green and prices are lower.' },
    { q: 'How much does a Kerala trip cost?', a: 'Our Kerala packages start from {minPrice} per person on twin sharing for hotels, transfers and sightseeing. Flights or trains to Kerala are optional and quoted separately, so you can book your own or ask us to add them.' },
    { q: 'What is included in a Kerala package?', a: 'Each package lists exactly what it covers: hotels with breakfast, airport or station pick-up, transfers between Munnar, Thekkady and Alleppey, the sightseeing in the itinerary (including the houseboat stay where listed) and, where marked, meals or a tour manager. Flights, trains, personal expenses and tips are not included unless stated.' },
    { q: 'Can I change the hotels or add nights?', a: 'Yes. Every package can be customised: change hotel category, add or remove nights, switch to a private car, upgrade your Alleppey houseboat or add places like Fort Kochi, Varkala or Kovalam.' },
  ],
  importantInfo: importantInfo('Christmas, New Year, Onam'),
  seasonalBanners: [],
  styles: ['family', 'wellness', 'honeymoon', 'luxury', 'customisable', 'budget'],
  buildYourOwnImage: 'mosaic-3',
  callbackImage: 'mosaic-2',
  accent: {
    color: '#A65A00',
    onDark: '#F4B23A',
    motif: { name: 'kasavu border line', svg: MOTIF, size: 12 },
    heroShade: 0.2,
  },
  // "Ghats blue + sunlight": the deep blue of the hills in the cover photo (public/kerala.jpg) and of the word KERALA
  // in its sky, with warm sunlight gold: the standard page recoloured (theme.layout 'standard': same sections, same
  // order, same sizes), the cover column and facts strip included. It takes over from the brown-orange accent above
  // (the theme redefines --dest-accent and turns the heading motif off, theme.ts). Contrast (WCAG 2.1): white on #0F4C97
  // 8.40:1, on #0A3570 11.96:1; #0F4C97 on the page #FBFCFF 8.18:1, on the tint 7.53:1; gold on #0F4C97 6.22:1, on
  // #0A3570 8.85:1; #2A1E08 on the gold 12.07:1. Gold is never text on the pale page. Text #14203A 15.78:1, muted
  // #576279 5.97:1.
  theme: {
    primary: '#0F4C97', primaryDark: '#0A3570', accent: '#FFD98A', accentInk: '#2A1E08', tint: '#EDF3FC', tintLine: '#CDDCF3', onPrimary: '#FFFFFF',
    pageBg: '#FBFCFF', ink: '#14203A', muted: '#576279', line: '#E0E7F2', layout: 'standard', cover: true,
    // The facts strip's labels in the primary and its border in the tint line; the "new trips" box's dashed border in
    // the tint line; the short line before eyebrows in the primary.
    factsInPrimary: true,
    emptyInTintLine: true,
    kickerLinePrimary: true,
    // Headings (the cover tagline, section and block headings) in Outfit (Sri Lanka's instance), 500, upright, -0.01em.
    headingFont: 'outfit',
  },
  seo: {
    title: 'Kerala Tour Packages 2026–27: Munnar, Thekkady, Alleppey & More',
    description: 'Plan a Kerala trip: Munnar’s tea hills, Periyar Lake at Thekkady and a houseboat on the Alleppey backwaters, in packages our specialists customise.',
    ogTitle: 'Kerala tours & trips 2026–27',
    ogDescription: 'Munnar’s tea hills, Thekkady and the Alleppey backwaters, planned by Kerala specialists and fully customisable.',
  },
  analytics: { page: 'kerala', callbackKey: 'atk:kerala-callback' },
};
