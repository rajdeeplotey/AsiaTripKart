// Bhutan. Packages, counts and prices come from the catalogue (lib/content.ts, country "Bhutan"); nothing here is a
// price or a count. Facts and their sources (research notes, 2026-11-18):
// - bestTime:
//   https://bhutan.travel/faqs (Department of Tourism, Bhutan: four seasons — spring March to May, ‘nature in full bloom’; autumn September to November, ‘bright, sunny days’, ‘season of feasts and festivals as farmers reap the fruits of their work’; summer June to August)
//   https://en.wikipedia.org/wiki/Thimphu (climate table: Thimphu-Simtokha 1996–2017, National Center for Hydrology and Meteorology; rain concentrated Jun–Aug, Nov 1.2 mm, Dec 3.7 mm)
//   Lonely Planet ‘best time to visit Bhutan’ (https://www.lonelyplanet.com/articles/best-time-to-visit-bhutan) returned 403 to the fetcher; its spring/autumn advice was seen only in search snippets
// - currency:
//   https://en.wikipedia.org/wiki/Bhutanese_ngultrum (symbol ‘Nu.’, ISO BTN, minted/issued by the Royal Monetary Authority of Bhutan, ‘pegged to the Indian rupee at parity’)
//   https://bhutan.travel/faqs (‘Bhutan’s currency is called ngultrum. It’s 1:1 with Indian rupees.’ and ‘Cash in US dollars and Indian rupees is also widely accepted.’)
// - bestTimeByMonth:
//   https://en.wikipedia.org/wiki/Thimphu (climate table, Thimphu-Simtokha station, 2,310 m, 1996–2017 normals, source National Center for Hydrology and Meteorology): temp column = Thimphu mean daily maximum, rounded (Jan 14.8, Feb 16.6, Mar 19.3, Apr 22.4, May 24.8, Jun 26.7, Jul 27.0, Aug 27.3, Sep 26.0, Oct 23.7, Nov 19.7, Dec 16.6). Precipitation mm: Jan 6.3, Feb 9.2, Mar 20.4, Apr 29.9, May 49.8, Jun 97.7, Jul 152.8 (wettest), Aug 120.8, Sep 73.9, Oct 43.1, Nov 1.2, Dec 3.7.
//   https://en.wikipedia.org/wiki/Paro,_Bhutan (Paro mean daily max 1996–2017, NCHM Climate Data Book 2018: Jan 13.2 … Jul 25.0 … Dec 14.6 — about 1–2 °C cooler than Thimphu)
//   https://en.wikipedia.org/wiki/Punakha (Punakha mean daily max 1990–2017, NCHM: Jan 18.8 … Jul 30.7 … Dec 20.2; ‘quite warm in winter and hot in summer’)
//   https://bhutan.travel/faqs (season descriptions)
//   https://en.wikipedia.org/wiki/Punakha_Dzong (Punakha Dromche/Tshechu from the 9th day of the first Bhutanese month, Feb–Mar)
//   https://en.wikipedia.org/wiki/Rinpung_Dzong (Paro Tshechu 11th–15th day of the 2nd lunar month, usually March or April)
//   https://en.wikipedia.org/wiki/Thimphu (Thimphu Tshechu held in September or October)
//   https://en.wikipedia.org/wiki/Phobjikha_Valley (cranes arrive late October, leave mid-February)
// - bestTimeTips:
//   https://bhutan.travel/faqs
//   https://en.wikipedia.org/wiki/Thimphu (rainfall by month; Thimphu Tshechu Sep or Oct)
//   https://en.wikipedia.org/wiki/Punakha (warmer winters: Jan max 18.8 °C vs 14.8 °C in Thimphu)
//   https://en.wikipedia.org/wiki/Rinpung_Dzong (Paro Tshechu March or April)
// - faq:
//   Best-time answer: https://bhutan.travel/faqs, https://en.wikipedia.org/wiki/Thimphu, https://en.wikipedia.org/wiki/Punakha
//   Visa answer deliberately states no rule or fee (Thailand pattern). Cost answer uses {minPrice} only. ‘Included’ answer follows the site’s package inclusions for bhutan-happiness-trail (hotel, meals, transfers, sightseeing; lib/content.ts).
// - mapCities:
//   https://en.wikipedia.org/wiki/Thimphu (27.47222, 89.63611)
//   https://en.wikipedia.org/wiki/Punakha (27.583, 89.8583; Punakha Dzong itself 27°34′55″N 89°51′47″E per https://en.wikipedia.org/wiki/Punakha_Dzong)
//   https://en.wikipedia.org/wiki/Paro,_Bhutan (27.433, 89.417)
//   https://en.wikipedia.org/wiki/Phobjikha_Valley (27.45833, 90.18056)
//   https://en.wikipedia.org/wiki/Jakar (Bumthang pin = Jakar, 27°33′N 90°44′E)
//   https://en.wikipedia.org/wiki/Ha,_Bhutan (Haa town, 27.3825, 89.285)
// - places:
//   https://en.wikipedia.org/wiki/Thimphu (Tashichho Dzong seat of government since 1952; capital moved from Punakha 1955, declared capital 1961; Memorial Chorten 1974; weekend market on the west bank of the Wang Chu)
//   https://en.wikipedia.org/wiki/Punakha (capital and seat of government until 1955; ~1,200 m; warm winters)
//   https://en.wikipedia.org/wiki/Punakha_Dzong (built 1637–38 at the confluence of the Pho Chhu and Mo Chhu; second-oldest and second-largest dzong)
//   https://en.wikipedia.org/wiki/Paro,_Bhutan (Paro International Airport, Rinpung Dzong)
//   https://en.wikipedia.org/wiki/Paro_Taktsang (3,120 m, about 900 m above the Paro valley, ~10 km north of Paro town, founded 1692)
//   https://en.wikipedia.org/wiki/Phobjikha_Valley (U-shaped valley, ~3,000 m, Gangtey Monastery, black-necked cranes late Oct – mid-Feb)
//   https://en.wikipedia.org/wiki/Jakar (Bumthang valley; Jakar Dzong 1667; Jambay Lhakhang; Kurjey Lhakhang)
//   https://en.wikipedia.org/wiki/Haa_District (valley opened to foreign tourism in 2002; Lhakhang Karpo and Lhakhang Nagpo said by local historians to date from the 7th century)
// - festivals:
//   https://en.wikipedia.org/wiki/Rinpung_Dzong (Paro Tshechu at Rinpung Dzong, 11th–15th day of the 2nd month of the Bhutanese lunar calendar, usually March or April)
//   https://en.wikipedia.org/wiki/Tshechu (cham dances; thongdrel unfurled before dawn on the final day and rolled up before sunrise)
//   https://en.wikipedia.org/wiki/Rinpung_Dzong (thongdrel shown before dawn on the 15th day, ‘to keep to the tradition of not allowing sunlight to fall on it’)
//   https://en.wikipedia.org/wiki/Thimphu (Thimphu Tshechu held in September or October, in the courtyards of Tashichho Dzong)
//   https://en.wikipedia.org/wiki/Punakha_Dzong (Punakha Dromche and five-day Punakha Tshechu begin on the 9th day of the first Bhutanese month, February–March)
// - discover:
//   https://en.wikipedia.org/wiki/Thimphu (Tashichho Dzong houses the government secretariat/ministries and the central monastic body)
//   https://en.wikipedia.org/wiki/Dochula_Pass (on the road between Thimphu and Punakha, ~3,100 m)
//   https://en.wikipedia.org/wiki/Punakha (about 72 km / ~3 hours by car from Thimphu)
//   https://en.wikipedia.org/wiki/Punakha_Dzong
//   https://en.wikipedia.org/wiki/Paro_Taktsang
//   https://en.wikipedia.org/wiki/Rinpung_Dzong
// - accent:
//   Contrast computed locally with the WCAG 2.1 relative-luminance formula.
// Accent: The owner’s saffron, darkened for text: it echoes the gilded roof pinnacles and saffron-gold trims on dzongs (visible in the Punakha and Tashichho photos) without reproducing the flag. Contrast (WCAG 2.1 relative-luminance formula): #A35400 on #FBF8F3 = 5.18:1; #F4B03C on #052943 = 7.92:1. A brighter saffron such as #B05F00 fails on cream (4.42:1).
// Photos: scripts/destination-photos/bhutan.json (credits in public/images/destinations/bhutan/CREDITS.md).
import { BUSINESS, importantInfo, whyBook } from './shared';
import type { DestinationConfig } from './types';

// dzong window line: Recommended instead of the endless knot. The endless knot is one of the Eight Auspicious Symbols of Buddhism (and of Hinduism and Jainism; source: https://en.wi
const MOTIF = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="24" viewBox="0 0 64 24" fill="none" stroke="#A35400" stroke-opacity=".18" stroke-width="1" stroke-linejoin="round"><path d="M0 21h64"/><path d="M10 21V10h2V8h8v2h2v11M42 21V10h2V8h8v2h2v11"/><path d="M14 21v-7h4v7M46 21v-7h4v7"/></svg>`;

export const bhutan: DestinationConfig = {
  slug: 'bhutan',
  name: 'Bhutan',
  catalogCountry: 'Bhutan',
  region: 'South Asia',
  heading: { accentWords: 'tours & trips', year: '2026–27' },
  heroIntro: 'The hike to Paro’s cliffside Tiger’s Nest, Punakha Dzong where two rivers meet and Tashichho Dzong in the capital, Thimphu, planned by Bhutan specialists and fully customisable.',
  packagePhotos: { 'bhutan-happiness-trail': ['mosaic-1', 'mosaic-2', 'mosaic-3'] },
  searchWords: ['Thimphu', 'Tiger’s Nest', 'Pilgrimage', 'Adventure', 'Paro + Punakha'],
  askExample: 'e.g. Can we time our trip for the Thimphu Tshechu and add a night in Phobjikha?',
  hero: { image: 'hero', mobileImage: 'hero-mobile' },
  bestTime: 'Mar – May, Sep – Nov',
  currency: 'Bhutanese Ngultrum (Nu.)',
  ...BUSINESS,
  places: {
    Thimphu: { blurb: 'Bhutan’s capital, in the Wang Chu valley: Tashichho Dzong, the seat of government since 1952, the white Memorial Chorten and a weekend market by the river.', image: 'mosaic-2' },
    Punakha: { blurb: 'Bhutan’s capital until 1955, lower and warmer than Thimphu, where Punakha Dzong (1637–38) stands at the meeting of the Pho Chhu and Mo Chhu rivers.', image: 'mosaic-3' },
    Paro: { blurb: 'Home to Paro International Airport and Rinpung Dzong, and the base for the hike to Paro Taktsang, the Tiger’s Nest, on a cliff about 900 m above the valley.', image: 'mosaic-1' },
    'Phobjikha Valley': { blurb: 'A wide, U-shaped valley at about 3,000 m below Gangtey Monastery, where black-necked cranes spend the winter from late October to mid-February.' },
    Bumthang: { blurb: 'A group of valleys in central Bhutan around the town of Jakar, with Jakar Dzong (1667) and old temples such as Jambay Lhakhang and Kurjey Lhakhang.' },
    Haa: { blurb: 'A quiet valley west of Paro, opened to foreign visitors in 2002, with the White and Black Temples (Lhakhang Karpo and Lhakhang Nagpo), said to date from the 7th century.' },
  },
  mapCities: ['Thimphu', 'Punakha', 'Paro', 'Phobjikha Valley', 'Bumthang', 'Haa'],
  discover: {
    intro: [
      'Bhutan is a small Himalayan kingdom between India and China: steep forested valleys, fast-flowing rivers and dzongs, the whitewashed fortress-monasteries that still house both government offices and monks. Its best-known sights sit in the west of the country, a few hours’ drive apart.',
      'Most first trips start in Thimphu, the capital, with Tashichho Dzong and the weekend market by the Wang Chu. The road then crosses the Dochula pass to Punakha, the old capital, where Punakha Dzong stands at the meeting of two rivers. The trip ends in Paro, with Rinpung Dzong and the hike up to the Tiger’s Nest, about 900 m above the valley floor.',
      'Every AsiaTripKart package is built by our Bhutan specialists and can be changed: swap a hotel, add a night, add the Phobjikha Valley or Haa, or time your trip for the Paro Tshechu in March or April, or the Thimphu Tshechu in September or October.',
    ],
    mosaic: [
      { image: 'mosaic-1', label: 'Tiger’s Nest, Paro' },
      { image: 'mosaic-2', label: 'Tashichho Dzong, Thimphu' },
      { image: 'mosaic-3', label: 'Punakha Dzong' },
    ],
  },
  bestTimeByMonth: [
    { month: 'Jan', level: 'good', temp: '15°', note: 'Cold nights, dry clear days' },
    { month: 'Feb', level: 'good', temp: '17°', note: 'Cool; Punakha festival' },
    { month: 'Mar', level: 'peak', temp: '19°', note: 'Spring; Paro Tshechu' },
    { month: 'Apr', level: 'peak', temp: '22°', note: 'Mild days, valleys in bloom' },
    { month: 'May', level: 'peak', temp: '25°', note: 'Warm; showers start' },
    { month: 'Jun', level: 'rainy', temp: '27°', note: 'Monsoon begins' },
    { month: 'Jul', level: 'rainy', temp: '27°', note: 'Wettest month in Thimphu' },
    { month: 'Aug', level: 'rainy', temp: '27°', note: 'Monsoon rain, green valleys' },
    { month: 'Sep', level: 'good', temp: '26°', note: 'Rains ease; Thimphu Tshechu' },
    { month: 'Oct', level: 'peak', temp: '24°', note: 'Clear skies, festival season' },
    { month: 'Nov', level: 'peak', temp: '20°', note: 'Dry; cranes in Phobjikha' },
    { month: 'Dec', level: 'good', temp: '17°', note: 'Cold nights, dry sunny days' },
  ],
  bestTimeTips: [
    { title: 'Mar – May: spring', body: 'Mild days in Thimphu and Paro, the valleys in bloom and the Paro Tshechu in March or April. Showers become more frequent from May.' },
    { title: 'Jun – Aug: monsoon', body: 'Warm and wet: most of Thimphu’s rain falls from June to August, peaking in July. Sightseeing goes on, so pack rain gear and keep some flexibility in your days.' },
    { title: 'Sep – Feb: clear and festive', body: 'Autumn brings bright, sunny days, the harvest and the Thimphu Tshechu in September or October. From December it is cold, especially at night, but days are mostly dry and clear, and Punakha stays milder.' },
  ],
  whyBook: whyBook('Bhutan’s valleys, dzongs and festivals'),
  faq: [
    { q: 'Do Indian passport holders need a visa for Bhutan?', a: 'Bhutan’s entry rules for Indian travellers change from time to time, so we don’t publish a fixed rule here. Our visa desk confirms the current requirement for your dates when you enquire, and packages marked “Visa” include the paperwork.' },
    { q: 'What is the best time to visit Bhutan?', a: 'March to May and September to November are the best times for a Thimphu, Punakha and Paro trip: mild, mostly dry days, with the Paro Tshechu in spring and the Thimphu Tshechu in autumn. June to August is the monsoon, with frequent rain, and December to February is cold but usually dry and clear, with milder days in Punakha.' },
    { q: 'How much does a Bhutan trip cost from India?', a: 'Our Bhutan packages start from {minPrice} per person on twin sharing for hotels, transfers and sightseeing. Flights are optional and quoted separately, so you can use your own or ask us to add them.' },
    { q: 'What is included in a Bhutan package?', a: 'Each package lists exactly what it covers: hotels, the meals shown, airport and inter-city transfers, the sightseeing in the itinerary (including the Tiger’s Nest hike where listed) and, where marked, help with entry paperwork or a tour manager. Flights, personal expenses and tips are not included unless stated.' },
    { q: 'Can I change the hotels or add nights?', a: 'Yes. Every package can be customised: change hotel category, add or remove nights, switch to private transfers or add places like the Phobjikha Valley, Haa or Bumthang.' },
  ],
  importantInfo: importantInfo('the Paro and Thimphu tshechus, October'),
  seasonalBanners: [],
  styles: ['pilgrimage', 'adventure', 'wellness', 'honeymoon', 'family', 'customisable'],
  buildYourOwnImage: 'mosaic-2',
  callbackImage: 'mosaic-3',
  accent: {
    color: '#A35400',
    onDark: '#F4B03C',
    motif: { name: 'dzong window line', svg: MOTIF, size: 24 },
  },
  // "Pine forest + gold": the green of the pine slopes around Tiger's Nest in the cover photo (public/bhutan.jpg) with
  // the gold of the monastery roofs: the standard page recoloured (theme.layout 'standard': same sections, same order,
  // same sizes), the cover column and facts strip included. It takes over from the saffron accent above (the theme
  // redefines --dest-accent and turns the heading motif off, theme.ts). Close to Vietnam's green and to the months
  // chart's "peak" green (accepted; the chart keeps its colours). Contrast (WCAG 2.1): white on #2C5A3A 7.98:1, on
  // #1D4029 11.55:1; #2C5A3A on the page #FBFEFC 7.86:1, on the tint 7.25:1; gold on #2C5A3A 4.92:1, on #1D4029
  // 7.12:1; #2A1D06 on the gold 10.13:1. Gold is never text on the pale page. Text #16281C 15.27:1, muted #57695C 5.78:1.
  theme: {
    primary: '#2C5A3A', primaryDark: '#1D4029', accent: '#F6C453', accentInk: '#2A1D06', tint: '#EEF6F0', tintLine: '#CFE4D5', onPrimary: '#FFFFFF',
    pageBg: '#FBFEFC', ink: '#16281C', muted: '#57695C', line: '#E0EBE3', layout: 'standard', cover: true,
    // The facts strip's labels in the primary and its border in the tint line; the "new trips" box's dashed border in
    // the tint line; the short line before eyebrows in the primary.
    factsInPrimary: true,
    emptyInTintLine: true,
    kickerLinePrimary: true,
    // Headings (the cover title, section and block headings) in Tenor Sans (the Maldives' instance), 400, upright,
    // letter-spacing 0.
    headingFont: 'tenor-sans',
  },
  seo: {
    title: 'Bhutan Tour Packages 2026–27: Thimphu, Punakha, Paro & More',
    description: 'Plan a Bhutan trip from India: Thimphu’s Tashichho Dzong, Punakha Dzong where two rivers meet and the Tiger’s Nest hike in Paro, in packages we customise.',
    ogTitle: 'Bhutan tours & trips 2026–27',
    ogDescription: 'Paro’s Tiger’s Nest, Thimphu and Punakha’s dzongs, planned by Bhutan specialists and fully customisable.',
  },
  analytics: { page: 'bhutan', callbackKey: 'atk:bhutan-callback' },
};
