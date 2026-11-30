// Sri Lanka. Packages, counts and prices come from the catalogue (lib/content.ts, country "Sri Lanka"); nothing here is a
// price or a count. Facts and their sources (research notes, 2026-11-18):
// - bestTime:
//   https://www.roughguides.com/sri-lanka/when-to-go/ (west and south coasts and hill country: “best off going between December and March”; south-west (Yala) monsoon brings rain to the west and south-west coasts and the hill country “from April or May to September”, wettest April to June; north-east (Maha) monsoon hits the east coast November to March)
//   https://en.wikipedia.org/wiki/Galle (climate table, NOAA/WMO 1991–2020 normals: Jan 86.8, Feb 71.1, Mar 89.9 mm vs May 315.9, Oct 344.5 mm)
// - currency:
//   https://en.wikipedia.org/wiki/Sri_Lankan_rupee (Sri Lankan rupee, ISO LKR, issued by the Central Bank of Sri Lanka; ₨ / Rs (plural abbreviation), රු in Sinhala)
//   https://en.wikivoyage.org/wiki/Sri_Lanka (“the Sri Lankan rupee, denoted by the symbol “රු” or “Rs” (ISO code: LKR)”)
// - bestTimeByMonth:
//   https://en.wikipedia.org/wiki/Galle (climate table, NOAA/WMO 1991–2020 normals): temp column = Galle mean daily maximum, rounded (Jan 29.9, Feb 30.7, Mar 31.6, Apr 31.4, May 30.4, Jun 29.4, Jul 29.0, Aug 29.0, Sep 29.2, Oct 29.4, Nov 29.9, Dec 29.9 °C). Galle is the main south-coast area (Bentota is 56 km north). Rainfall mm: Jan 86.8, Feb 71.1 (driest), Mar 89.9, Apr 201.9, May 315.9, Jun 184.0, Jul 172.6, Aug 161.9, Sep 260.9, Oct 344.5 (wettest), Nov 282.6, Dec 175.9.
//   https://en.wikipedia.org/wiki/Kandy (climate table, weaker sources: Weather2Travel / Climate-Data.org): Kandy highs 27–30 °C, rainfall Jan–Mar 71–79 mm, Oct 264, Nov 296 mm; Jul 128, Aug 113 mm.
//   https://en.wikivoyage.org/wiki/Sri_Lanka (hill country “at its sunniest from January-March”; August ideal for the Esala Perahera)
//   https://en.wikipedia.org/wiki/Climate_of_Sri_Lanka (south-west monsoon mid-May to October; October–November inter-monsoon with squalls and thunderstorms)
//   https://www.roughguides.com/sri-lanka/when-to-go/
//   https://www.timeanddate.com/holidays/sri-lanka/2027 (New Year’s Eve 13 Apr, New Year 14 Apr, Vesak Poya 19 May 2027)
// - bestTimeTips:
//   https://www.roughguides.com/sri-lanka/when-to-go/
//   https://en.wikipedia.org/wiki/Climate_of_Sri_Lanka
//   https://en.wikipedia.org/wiki/Galle (October wettest, 344.5 mm)
// - faq:
//   https://www.roughguides.com/sri-lanka/when-to-go/ (best-time answer)
//   Visa answer deliberately states no rule (Thailand pattern). Cost answer uses {minPrice} only.
// - mapCities:
//   https://en.wikipedia.org/wiki/Kandy (7.2931, 80.635)
//   https://en.wikipedia.org/wiki/Ella,_Sri_Lanka (6.87528, 81.03833; elevation 1,041 m)
//   https://en.wikipedia.org/wiki/Bentota (6.42, 80.00)
//   https://en.wikipedia.org/wiki/Colombo (6.93444, 79.84278)
//   https://en.wikipedia.org/wiki/Sigiriya (7.95694, 80.75972)
//   https://en.wikipedia.org/wiki/Galle_Fort (Galle pin = Galle Fort, 6.025833, 80.2175)
//   https://en.wikipedia.org/wiki/Yala_National_Park (park centre 6.550, 81.500)
// - places:
//   https://en.wikipedia.org/wiki/Kandy (last capital of the Sri Lankan kings; Temple of the Tooth houses the relic of the Buddha’s tooth; Kandy Lake; UNESCO 1988)
//   https://en.wikipedia.org/wiki/Ella,_Sri_Lanka (elevation 1,041 m; tea plantations; Little Adam’s Peak; on the Colombo–Badulla line)
//   https://en.wikipedia.org/wiki/Nine_Arch_Bridge (Demodara, near Ella)
//   https://en.wikipedia.org/wiki/Bentota (about 65 km south of Colombo, mouth of the Bentota River, beach, water sports)
//   https://en.wikipedia.org/wiki/Colombo (largest city; commercial capital; Galle Face Green; Fort)
//   https://en.wikipedia.org/wiki/Sigiriya (Kashyapa, CE 477–495; rock about 180 m; Lion Gate, head collapsed; UNESCO 1982)
//   https://en.wikipedia.org/wiki/Galle_Fort (Portuguese 1588, Dutch fortification from 1649; UNESCO 1988; lighthouse erected 1938/1939)
//   https://en.wikipedia.org/wiki/Yala_National_Park (“one of the highest leopard population densities in the world”; elephants; 215 bird species)
// - festivals:
//   https://en.wikipedia.org/wiki/Sinhalese_New_Year (13 or 14 April; end of harvest season; auspicious times, kiribath, games, sweets)
//   https://www.timeanddate.com/holidays/sri-lanka/2027 (13–14 Apr 2027; Vesak Poya 19 May 2027; Nikini Poya 16 Aug 2027)
//   https://en.wikipedia.org/wiki/Vesak (birth, enlightenment and death of the Buddha; in Sri Lanka Vesak kuudu lanterns, thorana pandals, dansal food stalls)
//   https://en.wikipedia.org/wiki/Esala_Perahera (July and August in Kandy; five nights of Kumbal Perahera then five of Randoli Perahera, the final Randoli usually on the Nikini full moon Poya)
//   https://www.roughguides.com/sri-lanka/when-to-go/ (Esala Perahera July or August; Vesak in May; New Year 13–14 April)
// - discover:
//   https://en.wikipedia.org/wiki/Kandy
//   https://en.wikipedia.org/wiki/Ella,_Sri_Lanka
//   https://en.wikipedia.org/wiki/Bentota
//   https://en.wikipedia.org/wiki/Galle_Fort
//   https://en.wikipedia.org/wiki/Sigiriya
//   https://en.wikipedia.org/wiki/Yala_National_Park
//   https://en.wikipedia.org/wiki/Esala_Perahera
// - accent:
//   Contrast computed locally with the WCAG 2.1 relative-luminance formula.
// Accent: A deep tea-leaf green from the hill-country estates around Kandy and Ella, paired with a warm saffron like the painted panels of the south-coast outrigger fishing boats (no flag or religious imagery). Contrast: #2E6B3F on #FBF8F3 = 6.02:1; #F2B544 on #052943 = 8.16:1 (WCAG 2.1 relative-luminance formula).
// Photos: scripts/destination-photos/sri-lanka.json (credits in public/images/destinations/sri-lanka/CREDITS.md).
import { BUSINESS, importantInfo, whyBook } from './shared';
import type { DestinationConfig } from './types';

// tea sprig line: The tea sprig of “two leaves and a bud” that pickers take from the bushes. Drawn as a single continuous stroke: a low, gently wavy stem line that rises into a s
const MOTIF = `<svg xmlns="http://www.w3.org/2000/svg" width="56" height="24" viewBox="0 0 56 24" fill="none" stroke="#2E6B3F" stroke-opacity=".18" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"><path d="M0 20h56"/><path d="M28 20V8"/><path d="M28 14c-6 0-9-4-9-8 5 0 9 3 9 8z"/><path d="M28 12c6 0 9-4 9-8-5 0-9 3-9 8z"/><path d="M28 8c-1.5-2-1.5-4 0-6 1.5 2 1.5 4 0 6z"/></svg>`;

export const sriLanka: DestinationConfig = {
  slug: 'sri-lanka',
  name: 'Sri Lanka',
  catalogCountry: 'Sri Lanka',
  region: 'South Asia',
  heading: { accentWords: 'tours & trips', year: '2026–27' },
  heroIntro: 'Kandy’s Temple of the Tooth, the tea-covered hills around Ella, Sigiriya’s rock fortress and the beaches of Bentota and Galle, planned by Sri Lanka specialists and fully customisable.',
  packagePhotos: { 'sri-lanka-hill-country-coast': ['mosaic-1', 'mosaic-2', 'place-bentota'] },
  searchWords: ['Kandy', 'Ella', 'Family', 'Wildlife', 'Kandy + Ella'],
  askExample: 'e.g. Can we add a safari day in Yala and travel in late January?',
  hero: { image: 'hero', mobileImage: 'hero-mobile' },
  bestTime: 'Dec – Mar',
  currency: 'Sri Lankan Rupee (Rs)',
  ...BUSINESS,
  places: {
    Kandy: { blurb: 'Sri Lanka’s last royal capital, a UNESCO-listed hill city around Kandy Lake and the Temple of the Tooth, which houses the island’s most sacred Buddhist relic.', image: 'mosaic-2' },
    Ella: { blurb: 'A small hill town at about 1,040 m, ringed by tea estates, with walks to Little Adam’s Peak and the Nine Arch Bridge on the railway to Badulla.', image: 'mosaic-1' },
    Bentota: { blurb: 'A beach town about 65 km south of Colombo at the mouth of the Bentota River, known for its long beach, river trips and water sports.', image: 'place-bentota' },
    Colombo: { blurb: 'Sri Lanka’s largest city and commercial capital, with the seafront promenade of Galle Face Green and the colonial-era Fort district.' },
    Sigiriya: { blurb: 'A 5th-century royal citadel on top of a 180 m granite rock, entered through the remains of the Lion Gate; a UNESCO World Heritage Site since 1982.', image: 'hero' },
    Galle: { blurb: 'A UNESCO-listed fortified old town on the south coast, with Dutch-era ramparts, a 1930s lighthouse and streets of colonial houses.', image: 'mosaic-3' },
    Yala: { blurb: 'A national park in the south-east known for one of the world’s highest densities of leopards, plus wild elephants and around 215 bird species.' },
  },
  mapCities: ['Kandy', 'Ella', 'Bentota', 'Colombo', 'Sigiriya', 'Galle', 'Yala'],
  discover: {
    intro: [
      'Sri Lanka packs a lot into one island a short flight from India: ancient royal capitals and the rock fortress of Sigiriya, cool tea-covered hills in the centre, wildlife parks in the south-east and a long coast of palm-lined beaches and old trading ports.',
      'Most first trips start in Kandy, the last royal capital and a UNESCO World Heritage city built around a lake and the Temple of the Tooth. From there the hill-country railway climbs through tea estates to Ella, a small hill town with walks to Little Adam’s Peak and the Nine Arch Bridge. Then head down to the south-west coast at Bentota, with a day trip to Galle’s Dutch-era fort.',
      'Every AsiaTripKart package is built by our Sri Lanka specialists and can be changed: swap a hotel, add a night, add Sigiriya or a Yala safari, or time your trip for the Sinhala and Tamil New Year in April or Kandy’s Esala Perahera in July or August.',
    ],
    mosaic: [
      { image: 'mosaic-1', label: 'Tea country, Ella' },
      { image: 'mosaic-2', label: 'Temple of the Tooth, Kandy' },
      { image: 'mosaic-3', label: 'Galle Fort' },
    ],
  },
  bestTimeByMonth: [
    { month: 'Jan', level: 'peak', temp: '30°', note: 'Dry on coast and in hills' },
    { month: 'Feb', level: 'peak', temp: '31°', note: 'Driest month on the coast' },
    { month: 'Mar', level: 'peak', temp: '32°', note: 'Hot, clear; hills sunniest' },
    { month: 'Apr', level: 'good', temp: '31°', note: 'New Year 13–14 Apr; showers' },
    { month: 'May', level: 'rainy', temp: '30°', note: 'SW monsoon; Vesak full moon' },
    { month: 'Jun', level: 'rainy', temp: '29°', note: 'Monsoon rain on south coast' },
    { month: 'Jul', level: 'good', temp: '29°', note: 'Drier spells; Perahera' },
    { month: 'Aug', level: 'good', temp: '29°', note: 'Kandy Esala Perahera' },
    { month: 'Sep', level: 'rainy', temp: '29°', note: 'Rain returns to the coast' },
    { month: 'Oct', level: 'rainy', temp: '29°', note: 'Wettest month in Galle' },
    { month: 'Nov', level: 'rainy', temp: '30°', note: 'Heavy inter-monsoon rain' },
    { month: 'Dec', level: 'peak', temp: '30°', note: 'Season starts; book early' },
  ],
  bestTimeTips: [
    { title: 'Dec – Mar: best season', body: 'The south-west coast and the hill country are at their driest and sunniest, so this is the best time for a Kandy, Ella and Bentota trip. It is also the busiest season, so book early for Christmas and New Year.' },
    { title: 'Apr – Sep: south-west monsoon', body: 'Rain arrives on the south-west coast and in the hills from April or May, heaviest until June. July and August bring drier spells and Kandy’s Esala Perahera, and the east coast is outside its monsoon.' },
    { title: 'Oct – Nov: inter-monsoon rain', body: 'Heavy showers and thunderstorms reach much of the island; October is the wettest month in Galle. The rain eases through December as the dry season returns to the south-west.' },
  ],
  whyBook: whyBook('Sri Lanka’s hills, coasts and seasons'),
  faq: [
    { q: 'Do Indian passport holders need a visa for Sri Lanka?', a: 'Sri Lanka’s entry rules for Indian travellers change from time to time, so we don’t publish a fixed rule here. Our visa desk confirms the current requirement for your dates when you enquire, and packages marked “Visa” include the paperwork.' },
    { q: 'What is the best time to visit Sri Lanka?', a: 'December to March is the best time for Kandy, Ella and the south-west beaches: dry and sunny on the coast and in the hills. The south-west monsoon brings rain from April or May to September (heaviest until June), and October and November are wet across much of the island, while the east coast has its monsoon from November to March.' },
    { q: 'How much does a Sri Lanka trip cost from India?', a: 'Our Sri Lanka packages start from {minPrice} per person on twin sharing for hotels, transfers and sightseeing. Flights are optional and quoted separately, so you can use your own or ask us to add them.' },
    { q: 'What is included in a Sri Lanka package?', a: 'Each package lists exactly what it covers: hotels with breakfast, airport and inter-city transfers, the sightseeing in the itinerary and, where marked, meals, safari jeeps, visa assistance or a guide. Flights, personal expenses and tips are not included unless stated.' },
    { q: 'Can I change the hotels or add nights?', a: 'Yes. Every package can be customised: change hotel category, add or remove nights, switch to private transfers, take the hill-country train between Kandy and Ella, or add places like Sigiriya, Galle or a safari in Yala National Park.' },
  ],
  importantInfo: importantInfo('Christmas, New Year, Sinhala and Tamil New Year'),
  seasonalBanners: [],
  styles: ['family', 'wildlife', 'honeymoon', 'adventure', 'customisable', 'budget'],
  buildYourOwnImage: 'mosaic-3',
  callbackImage: 'place-bentota',
  accent: {
    color: '#2E6B3F',
    onDark: '#F2B544',
    motif: { name: 'tea sprig line', svg: MOTIF, size: 24 },
  },
  // "Bright sky blue + sunlight": the blue of the train in the cover photo (public/Srilanka.jpg), with the gold of the
  // sunlight: the standard page recoloured (theme.layout 'standard': same sections, same order, same sizes), the cover
  // bar and facts strip included. It takes over from the tea-green accent above (the theme redefines --dest-accent and
  // turns the heading motif off, theme.ts). Contrast (WCAG 2.1): white on #1A7DB8 4.50:1 (buttons, and text from 14px
  // bold / 18px), white on #125C8A 7.18:1; #1A7DB8 on white 4.50:1, on the page #FBFDFF 4.41:1, on the tint 4.11:1, so
  // blue text under 18px and the heading accent words are #125C8A (7.04:1 on the page, 6.56:1 on the tint); gold on
  // #125C8A 5.05:1 (on #1A7DB8 only 3.16:1: large text only); #2A1E0A on the gold 11.45:1. Gold is never text on the
  // pale page. Text #14252F (15.4:1 on the page), muted #566872 (5.7:1).
  theme: {
    primary: '#1A7DB8', primaryDark: '#125C8A', accent: '#FFD27A', accentInk: '#2A1E0A', tint: '#EDF6FC', tintLine: '#CCE4F3', onPrimary: '#FFFFFF',
    pageBg: '#FBFDFF', ink: '#14252F', muted: '#566872', line: '#E0EAF0', layout: 'standard', cover: true,
    // The facts strip's labels in the primary (the small-text shade) and its border in the tint line.
    factsInPrimary: true,
    // Blue text under 18px, and the heading accent words, in primaryDark.
    textPrimary: '#125C8A',
    headingAccent: '#125C8A',
    // Headings (the cover title, section and block headings) in Outfit, 500, upright, letter-spacing -0.01em.
    headingFont: 'outfit',
  },
  seo: {
    title: 'Sri Lanka Tour Packages 2026–27: Kandy, Ella, Bentota & More',
    description: 'Plan a Sri Lanka trip from India: Kandy’s Temple of the Tooth, Ella’s tea hills, Sigiriya and the beaches of Bentota, in packages our specialists customise.',
    ogTitle: 'Sri Lanka tours & trips 2026–27',
    ogDescription: 'Kandy, Ella’s tea country and the south coast, planned by Sri Lanka specialists and fully customisable.',
  },
  analytics: { page: 'sri-lanka', callbackKey: 'atk:sri-lanka-callback' },
};
