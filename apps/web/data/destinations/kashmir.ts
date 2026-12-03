// Kashmir. Packages, counts and prices come from the catalogue (lib/content.ts, country "Kashmir India"); nothing here is a
// price or a count. Facts and their sources (research notes, 2026-11-18):
// - bestTime:
//   https://en.wikipedia.org/wiki/Srinagar (climate table 1991–2020: mildest highs Apr–Oct 20.6–30.0 °C; Oct driest 21.8 mm; Mar wettest 104.6 mm)
//   https://en.wikivoyage.org/wiki/Srinagar (“Most people visit the city in the summer months”; winter needs full winter gear, expect snow; Tulip Festival every year in April; Mughal gardens best in spring)
//   https://en.wikivoyage.org/wiki/Kashmir_Valley (spring flowers; Gulmarg skiing ‘till late March’; saffron in Pampore Oct–Nov)
//   Site cross-check: lib/content.ts lists bestMonths [4, 5, 6, 9, 10] for Kashmir; Jul–Aug are marked ‘good’ (warmest, a few more rainy days) and included in the Apr – Oct range.
// - currency:
//   https://en.wikipedia.org/wiki/Indian_rupee (Indian rupee, symbol ₹, ISO INR)
// - bestTimeByMonth:
//   https://en.wikipedia.org/wiki/Srinagar (Climate data for Srinagar, 1991–2020 normals). temp column = Srinagar mean daily maximum, rounded: Jan 7.1, Feb 10.5, Mar 15.5, Apr 20.6, May 24.7, Jun 28.5, Jul 30.0, Aug 29.7, Sep 27.6, Oct 23.0, Nov 15.9, Dec 9.9 °C. Precipitation: Mar 104.6 mm (wettest), Oct 21.8 mm (driest); rainy days Mar 7.2, Oct 2.0. Gulmarg (2,650 m) and Pahalgam (2,200 m) are much cooler.
//   https://en.wikivoyage.org/wiki/Srinagar (Tulip Festival in April)
//   https://en.wikivoyage.org/wiki/Kashmir_Valley (Gulmarg skiing till late March; saffron in Pampore Oct–Nov)
//   https://en.wikipedia.org/wiki/Gulmarg (meadows snow-covered in winter, wildflowers in spring and summer; heavy winter snowfall)
//   https://en.wikivoyage.org/wiki/Gulmarg (ski season from the December snowfall to March, April in a good season)
// - bestTimeTips:
//   https://en.wikipedia.org/wiki/Srinagar
//   https://en.wikivoyage.org/wiki/Srinagar
//   https://en.wikivoyage.org/wiki/Kashmir_Valley
//   https://en.wikivoyage.org/wiki/Gulmarg
// - faq:
//   Best-time answer: same sources as bestTime.
//   Permits answer deliberately states no rule (wording given by the owner). Cost answer uses {minPrice} only.
// - mapCities:
//   https://en.wikipedia.org/wiki/Srinagar (infobox 34.09, 74.79)
//   https://en.wikipedia.org/wiki/Gulmarg (34.05, 74.38; 2,650 m; ~56 km from Srinagar)
//   https://en.wikipedia.org/wiki/Pahalgam (34°01′N 75°11′E = 34.0167, 75.1833; 2,200 m; on the Lidder River)
//   https://en.wikipedia.org/wiki/Sonamarg (34.30146, 75.29252; 2,730 m; 80 km NE of Srinagar)
//   https://en.wikipedia.org/wiki/Doodhpathri (33.85, 74.56; 2,730 m; ~42 km from Srinagar)
// - places:
//   https://en.wikivoyage.org/wiki/Srinagar (houseboats on Dal Lake, shikara rides, Nishat Bagh, Shalimar Bagh, Tulip Garden)
//   https://en.wikipedia.org/wiki/Indira_Gandhi_Memorial_Tulip_Garden (Srinagar, seven terraces overlooking Dal Lake, base of the Zabarwan range)
//   https://en.wikipedia.org/wiki/Gulmarg (2,650 m; ~56 km from Srinagar; gondola from Gulmarg to Kongdori and a shoulder of Apharwat; skiing; wildflower meadows)
//   https://en.wikipedia.org/wiki/Pahalgam (2,200 m, banks of the Lidder River; valley branches to Aru; Betaab nearby)
//   https://en.wikipedia.org/wiki/Betaab_Valley (15 km from Pahalgam, Lidder River, named after the 1983 film Betaab)
//   https://en.wikipedia.org/wiki/Sonamarg (‘meadow of gold’, Sind River, ponies to Thajiwas glacier in summer)
//   https://en.wikipedia.org/wiki/Doodhpathri (sloping grassy meadows with flowers, cold streams, inaccessible in winter due to heavy snow)
// - festivals:
//   https://en.wikipedia.org/wiki/Indira_Gandhi_Memorial_Tulip_Garden (annual spring Tulip Festival run by the Government of Jammu and Kashmir)
//   https://en.wikivoyage.org/wiki/Srinagar (“The Tulip Festival which happens every year in the month of April”)
//   https://en.wikipedia.org/wiki/Gulmarg (“An annual three-day Gulmarg Winter Festival is held in March”)
// - discover:
//   https://en.wikivoyage.org/wiki/Srinagar
//   https://en.wikivoyage.org/wiki/Kashmir_Valley
//   https://en.wikipedia.org/wiki/Gulmarg
//   https://en.wikipedia.org/wiki/Pahalgam
//   https://en.wikipedia.org/wiki/Betaab_Valley
// - accent:
//   Contrast computed locally with the WCAG 2.1 relative-luminance formula.
// Accent: The deep russet of chinar (plane-tree) leaves in a Kashmiri autumn, a familiar motif in Kashmiri papier-mâché and embroidery, with the warm amber of the turning leaves for text over photos. Contrast: #A3361E on #FBF8F3 = 6.39:1; #F2A65A on #052943 = 7.39:1 (WCAG 2.1 relative-luminance formula).
// Photos: scripts/destination-photos/kashmir.json (credits in public/images/destinations/kashmir/CREDITS.md).
import { BUSINESS, importantInfo, whyBook } from './shared';
import type { DestinationConfig } from './types';

// chinar-leaf line: The five-lobed chinar leaf is used throughout Kashmiri crafts (papier-mâché, crewel and sozni embroidery). Drawn as a single stroke: a short horizontal stem lin
const MOTIF = `<svg xmlns="http://www.w3.org/2000/svg" width="56" height="24" viewBox="0 0 56 24" fill="none" stroke="#A3361E" stroke-opacity=".18" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"><path d="M0 22h56"/><path d="M20 22v-5M20 17l-7-2 3-3-4-4 5 1 3-6 3 6 5-1-4 4 3 3z"/><path d="M42 20c-4 0-4-6 0-6 3 0 3 4 0 4"/></svg>`;

export const kashmir: DestinationConfig = {
  slug: 'kashmir',
  name: 'Kashmir',
  catalogCountry: 'Kashmir India',
  jsonLdCountry: 'India',
  region: 'India',
  heading: { accentWords: 'tours & trips', year: '2026–27' },
  heroIntro: 'Shikara rides on Srinagar’s Dal Lake, Gulmarg’s meadows and winter snow, and the pine-lined Lidder valley at Pahalgam, planned by Kashmir specialists and fully customisable.',
  packagePhotos: { 'kashmir-paradise-on-earth': ['mosaic-1', 'mosaic-3', 'mosaic-2'] },
  searchWords: ['Srinagar', 'Gulmarg', 'Honeymoon', 'Family', 'Srinagar + Pahalgam'],
  askExample: 'e.g. Can we add a night in Sonamarg and travel in early May?',
  hero: { image: 'hero', mobileImage: 'hero-mobile' },
  bestTime: 'Apr – Oct',
  currency: 'Indian Rupee (₹)',
  ...BUSINESS,
  visaForIndians: 'Not needed',
  places: {
    Srinagar: { blurb: 'Kashmir’s main city: shikara rides and houseboats on Dal Lake, the Mughal gardens of Nishat and Shalimar, and the Tulip Garden in spring.', image: 'mosaic-1' },
    Gulmarg: { blurb: 'A meadow resort at 2,650 m, about 56 km from Srinagar, with wildflowers in summer, skiing in winter and a gondola towards Apharwat Peak.', image: 'mosaic-3' },
    Pahalgam: { blurb: 'A town at 2,200 m on the Lidder River, ringed by pine forest and the base for Betaab Valley and Aru.', image: 'mosaic-2' },
    Sonamarg: { blurb: 'The ‘meadow of gold’, about 80 km north-east of Srinagar on the Sind River, with pony trips up to the Thajiwas Glacier in summer.' },
    Doodhpathri: { blurb: 'A quiet, high grassy meadow about 42 km from Srinagar, with summer wildflowers and cold streams; snow closes it in winter.' },
  },
  mapCities: ['Srinagar', 'Gulmarg', 'Pahalgam', 'Sonamarg', 'Doodhpathri'],
  discover: {
    intro: [
      'Kashmir is a broad Himalayan valley in the Indian union territory of Jammu and Kashmir, ringed by high mountains. It is a place of lakes and Mughal gardens, pine and fir forests, and high meadows that are green and flowering in summer and deep in snow in winter.',
      'Most trips start in Srinagar, with a shikara ride on Dal Lake, a night on a houseboat and the terraced Mughal gardens of Nishat and Shalimar. Gulmarg, about 56 km away, has wildflower meadows in summer and skiing in winter, while Pahalgam sits on the Lidder River, close to Betaab Valley and Aru. Sonamarg and Doodhpathri are easy additions.',
      'Every AsiaTripKart package is built by our Kashmir specialists and can be changed: stay on a houseboat, add a night, go private, or time your trip for the Tulip Festival in Srinagar in April or the snow season from December to March.',
    ],
    mosaic: [
      { image: 'mosaic-2', label: 'Betaab Valley, Pahalgam' },
      { image: 'mosaic-1', label: 'Dal Lake, Srinagar' },
      { image: 'mosaic-3', label: 'Gulmarg meadows' },
    ],
  },
  bestTimeByMonth: [
    { month: 'Jan', level: 'good', temp: '7°', note: 'Snow; Gulmarg ski season' },
    { month: 'Feb', level: 'good', temp: '11°', note: 'Cold, snowy in Gulmarg' },
    { month: 'Mar', level: 'rainy', temp: '16°', note: 'Wettest month; spring starts' },
    { month: 'Apr', level: 'peak', temp: '21°', note: 'Tulip Festival in Srinagar' },
    { month: 'May', level: 'peak', temp: '25°', note: 'Mild; meadows turn green' },
    { month: 'Jun', level: 'peak', temp: '29°', note: 'Warm days, cool evenings' },
    { month: 'Jul', level: 'good', temp: '30°', note: 'Warmest month; some showers' },
    { month: 'Aug', level: 'good', temp: '30°', note: 'Warm; meadow wildflowers' },
    { month: 'Sep', level: 'peak', temp: '28°', note: 'Dry, clear and mild' },
    { month: 'Oct', level: 'peak', temp: '23°', note: 'Driest month; saffron harvest' },
    { month: 'Nov', level: 'good', temp: '16°', note: 'Cold nights; snow can start' },
    { month: 'Dec', level: 'good', temp: '10°', note: 'Snow season begins' },
  ],
  bestTimeTips: [
    { title: 'Apr – Jun: spring and early summer', body: 'Mild days in Srinagar, the Tulip Festival in April and green meadows in Gulmarg and Pahalgam. The Mughal gardens are at their best in spring.' },
    { title: 'Jul – Oct: summer to autumn', body: 'July and August are the warmest months, with wildflowers in the high meadows. September and October are dry and clear, and saffron is harvested at Pampore in October and November.' },
    { title: 'Dec – Mar: snow season', body: 'Cold, with snow in Gulmarg and around the valley; skiing in Gulmarg runs until about late March. Pack full winter clothing.' },
  ],
  whyBook: whyBook('Kashmir’s valleys, lakes and seasons'),
  faq: [
    { q: 'Do I need any permits or documents to visit Kashmir?', a: 'Indian citizens don’t need a visa. Rules for documents and any area permits can change, so our team confirms what you need for your dates when you enquire; carry a government photo ID.' },
    { q: 'What is the best time to visit Kashmir?', a: 'April to October is the most popular time: April brings the Tulip Festival in Srinagar, May and June are mild, July and August are the warmest months, and September and October are dry and clear. December to March is the snow season, best for skiing and snow in Gulmarg.' },
    { q: 'How much does a Kashmir trip cost?', a: 'Our Kashmir packages start from {minPrice} per person on twin sharing for hotels, transfers and sightseeing. Flights are optional and quoted separately, so you can use your own or ask us to add them.' },
    { q: 'What is included in a Kashmir package?', a: 'Each package lists exactly what it covers: hotels or houseboats with breakfast, airport and inter-city transfers, the sightseeing in the itinerary (such as a shikara ride on Dal Lake where listed) and, where marked, meals or a tour manager. Flights, gondola tickets, pony rides, personal expenses and tips are not included unless stated.' },
    { q: 'Can I change the hotels or add nights?', a: 'Yes. Every package can be customised: change hotel category, add a houseboat night on Dal Lake, add or remove nights, switch to private transfers or add places like Sonamarg or Doodhpathri.' },
  ],
  importantInfo: importantInfo('the tulip season, May–June, Christmas, New Year'),
  seasonalBanners: [],
  styles: ['honeymoon', 'family', 'adventure', 'luxury', 'customisable', 'budget'],
  buildYourOwnImage: 'mosaic-3',
  callbackImage: 'mosaic-1',
  accent: {
    color: '#A3361E',
    onDark: '#F2A65A',
    motif: { name: 'chinar-leaf line', svg: MOTIF, size: 24 },
    heroShade: 0.6,
  },
  // "Snow sky blue + white": the deep blue of the Gulmarg sky in the cover photo (public/kashmir.jpg) with snow white:
  // the standard page recoloured (theme.layout 'standard': same sections, same order, same sizes), the cover and facts
  // strip included. It takes over from the chinar-red accent above (the theme redefines --dest-accent and turns the
  // heading motif off, theme.ts). The accent is white (whiteAccent, as on Malaysia): white buttons and step circles on
  // the blue blocks, highlight words and small labels there in ice blue (theme.highlight); on white backgrounds the
  // primary instead (best-time borders, eyebrow lines, trip card badges via theme.badgeBg). Contrast (WCAG 2.1): white
  // on #1552A6 7.53:1, on #0D387A 11.27:1; #1552A6 on the page #FBFCFF 7.34:1, on the tint 6.76:1; #0D387A on white
  // 11.27:1; ice blue #BFD9FF on #1552A6 5.23:1, on #0D387A 7.83:1. Text #14203A 15.78:1, muted #576279 5.97:1.
  theme: {
    primary: '#1552A6', primaryDark: '#0D387A', accent: '#FFFFFF', accentInk: '#0D387A', tint: '#EEF3FC', tintLine: '#CFDDF4', onPrimary: '#FFFFFF',
    pageBg: '#FBFCFF', ink: '#14203A', muted: '#576279', line: '#E0E7F2', layout: 'standard', cover: true,
    whiteAccent: true,
    highlight: '#BFD9FF',
    badgeBg: '#1552A6',
    // The facts strip's labels in the primary and its border in the tint line; the "new trips" box's dashed border in
    // the tint line; the short line before eyebrows in the primary.
    factsInPrimary: true,
    emptyInTintLine: true,
    kickerLinePrimary: true,
    // Headings (section and block headings, the phone title) in Jost, 500, upright, letter-spacing 0.
    headingFont: 'jost',
  },
  seo: {
    title: 'Kashmir Tour Packages 2026–27: Srinagar, Gulmarg, Pahalgam & More',
    description: 'Plan a Kashmir trip: a shikara ride on Dal Lake, Gulmarg’s meadows and snow, and Pahalgam’s Lidder valley, in packages our specialists customise.',
    ogTitle: 'Kashmir tours & trips 2026–27',
    ogDescription: 'Srinagar’s Dal Lake, Gulmarg and Pahalgam, planned by Kashmir specialists and fully customisable.',
  },
  analytics: { page: 'kashmir', callbackKey: 'atk:kashmir-callback' },
};
