// South Korea. Packages, counts and prices come from the catalogue (lib/content.ts); nothing here is a
// price or a count (the catalogue has no South Korea trips yet: the page shows the "new trips" card). Facts and their sources (research notes, 2026-11-18):
// - bestTime:
//   https://english.visitkorea.or.kr/svc/contents/contentsView.do?vcontsId=140636 (Korea Tourism Organization, Climate & Seasons: recommends “visiting in spring (March to May) or fall (September to November)”)
// - currency:
//   https://en.wikipedia.org/wiki/South_Korean_won (South Korean won, symbol ₩, ISO KRW, issued by the Bank of Korea)
// - bestTimeByMonth:
//   https://en.wikipedia.org/wiki/Seoul (climate table, Seoul 1991–2020 normals, KMA): temp column = Seoul mean daily maximum, rounded (Jan 2.1, Feb 5.1, Mar 11.0, Apr 17.9, May 23.6, Jun 27.6, Jul 29.0, Aug 30.0, Sep 26.2, Oct 20.2, Nov 11.9, Dec 4.2). Precipitation: Jul 414.4, Aug 348.2 (wettest), Jan 16.8, Dec 22.6 mm.
//   https://en.wikipedia.org/wiki/Busan (Busan highs for reference: Jan 8.2 … Aug 29.5 °C) and https://en.wikipedia.org/wiki/Jeju_Island (Jeju City Jan 8.6, Aug 30.1 °C)
//   https://english.visitkorea.or.kr/svc/contents/contentsView.do?vcontsId=140636 (rainy season late June–July; typhoon season June–October; winter average 0–1 °C)
//   https://english.visitkorea.or.kr/svc/contents/contentsView.do?vcontsId=1593230 (2026 Fall Foliage Forecast: Seoraksan peak 25 Oct; Bukhansan 4 Nov, Hallasan 13 Nov)
//   https://en.wikipedia.org/wiki/Jinhae_Gunhangje_Festival (cherry blossom festival 1–10 April)
//   https://www.timeanddate.com/holidays/south-korea/2027 (Seollal 7 Feb 2027; Chuseok 14–16 Sep 2027)
// - bestTimeTips:
//   https://english.visitkorea.or.kr/svc/contents/contentsView.do?vcontsId=140636
//   https://english.visitkorea.or.kr/svc/contents/contentsView.do?vcontsId=1593230
//   https://en.wikipedia.org/wiki/Chuseok (masses travel home; tickets sell out; many businesses close)
//   https://en.wikipedia.org/wiki/Korean_New_Year
// - faq:
//   https://english.visitkorea.or.kr/svc/contents/contentsView.do?vcontsId=140636 (best-time answer)
//   Visa answer deliberately states no rule (Thailand pattern, “trips marked”). Cost answer is the owner’s wording, no numbers.
// - mapCities:
//   https://en.wikipedia.org/wiki/Seoul (infobox 37.56, 126.99)
//   https://en.wikipedia.org/wiki/Busan (35.180, 129.075)
//   https://en.wikipedia.org/wiki/Jeju_City (33.513, 126.523; Jeju pin = Jeju City, the island’s airport city)
//   https://en.wikipedia.org/wiki/Gyeongju (35.850, 129.217)
//   https://en.wikipedia.org/wiki/Sokcho (38.20694, 128.59194)
//   https://en.wikipedia.org/wiki/Jeonju (35.82389, 127.14750)
// - places:
//   https://en.wikipedia.org/wiki/Gyeongbokgung (established 1395, first royal palace of Joseon; Geunjeongjeon)
//   https://en.wikipedia.org/wiki/Bukchon_Hanok_Village (Jongno, hanok quarter; visiting hours 10:00–17:00 for non-residents since Nov 2024)
//   https://en.wikipedia.org/wiki/Busan (second-most populous city; Haeundae Beach; Gamcheon Culture Village; Jagalchi Market)
//   https://en.wikipedia.org/wiki/Jeju_Island (largest island; Hallasan 1,947 m, highest mountain; Jeju Volcanic Island and Lava Tubes)
//   https://en.wikipedia.org/wiki/Seongsan_Ilchulbong (tuff cone, 182 m, ‘sunrise peak’, UNESCO 2007, Seogwipo)
//   https://en.wikipedia.org/wiki/Gyeongju (Silla capital 57 BC–935 AD; Bulguksa and Seokguram UNESCO 1995; Cheomseongdae; royal tombs)
//   https://en.wikipedia.org/wiki/Seoraksan (near Sokcho; Ulsanbawi; national park 1970) and the VisitKorea foliage forecast above
//   https://en.wikipedia.org/wiki/Jeonju (over 800 hanok; Jeonju bibimbap; UNESCO City of Gastronomy 2012)
// - festivals:
//   https://en.wikipedia.org/wiki/Korean_New_Year (three-day holiday; charye; tteokguk; travel home)
//   https://en.wikipedia.org/wiki/Chuseok (15th day of 8th lunar month; 14–16 Sep 2027; songpyeon; seongmyo; tickets sell out)
//   https://www.timeanddate.com/holidays/south-korea/2027 (Seollal 7 Feb 2027)
//   https://en.wikipedia.org/wiki/Jinhae_Gunhangje_Festival (1–10 April since 2011; began 1963; honours Admiral Yi Sun-sin)
// - discover:
//   https://en.wikipedia.org/wiki/Gyeongbokgung
//   https://en.wikipedia.org/wiki/Bukchon_Hanok_Village
//   https://en.wikipedia.org/wiki/Busan
//   https://en.wikipedia.org/wiki/Jeju_Island
//   https://en.wikipedia.org/wiki/Seongsan_Ilchulbong
//   https://en.wikipedia.org/wiki/Jinhae_Gunhangje_Festival
//   https://english.visitkorea.or.kr/svc/contents/contentsView.do?vcontsId=1593230
// - accent:
//   Contrast computed locally with the WCAG 2.1 relative-luminance formula.
// Accent: The deep blue-green of dancheong, the painted decoration on the eaves of Korean palaces and temples (as on Gyeongbokgung’s halls), with a pale jade tint for text over dark photos; no flag colours or emblems. Contrast: #1F6B63 on #FBF8F3 = 5.93:1; #8ED8C3 on #052943 = 9.08:1 (WCAG 2.1 relative-luminance formula).
// Photos: scripts/destination-photos/south-korea.json (credits in public/images/destinations/south-korea/CREDITS.md).
import { BUSINESS, importantInfo, whyBook } from './shared';
import type { DestinationConfig } from './types';

// changsal lattice line: Changsal are the wooden lattice frames of hanok doors and windows, backed with paper. Draw one row of the simplest pattern (tti-sal / ‘a’-ja-sal style): a tile 
const MOTIF = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="16" viewBox="0 0 32 16" fill="none" stroke="#1F6B63" stroke-opacity=".18" stroke-width="1"><path d="M0 2h32M0 14h32M0 8h32M8 2v12M24 2v12M16 2v6"/></svg>`;

export const southKorea: DestinationConfig = {
  slug: 'south-korea',
  name: 'South Korea',
  region: 'East Asia',
  heading: { accentWords: 'tours & trips', year: '2026–27' },
  heroIntro: 'Seoul’s royal palaces and hanok lanes, Busan’s hillside villages and beaches, and the volcanic coast of Jeju, planned by South Korea specialists and fully customisable.',
  searchWords: ['Seoul', 'Jeju', 'Honeymoon', 'Family', 'Seoul + Busan'],
  askExample: 'e.g. Can we add two nights in Jeju and travel in mid-April?',
  hero: { image: 'hero', mobileImage: 'hero-mobile' },
  bestTime: 'Mar – May, Sep – Nov',
  currency: 'South Korean Won (₩)',
  ...BUSINESS,
  places: {
    Seoul: { blurb: 'South Korea’s capital: Gyeongbokgung, the Joseon dynasty’s first royal palace (1395), the hanok lanes of Bukchon and busy markets and food streets.', image: 'mosaic-1' },
    Busan: { blurb: 'South Korea’s second city, on the south coast: Haeundae Beach, Jagalchi seafood market and the hillside colours of Gamcheon Culture Village.', image: 'mosaic-2' },
    Jeju: { blurb: 'South Korea’s largest island, a volcanic UNESCO World Heritage Site with Hallasan, the country’s highest mountain, and the ‘sunrise peak’ of Seongsan Ilchulbong.', image: 'hero' },
    Gyeongju: { blurb: 'Capital of the Silla kingdom for almost 1,000 years: royal burial mounds, the Cheomseongdae observatory and the UNESCO-listed Bulguksa temple and Seokguram grotto.' },
    Sokcho: { blurb: 'An east-coast port at the edge of Seoraksan National Park, with granite peaks, the Ulsanbawi rock and bright autumn colour in October.' },
    Jeonju: { blurb: 'Home to a hanok village of more than 800 traditional buildings and to Jeonju bibimbap; a UNESCO City of Gastronomy since 2012.' },
  },
  mapCities: ['Seoul', 'Busan', 'Jeju', 'Gyeongju', 'Sokcho', 'Jeonju'],
  discover: {
    intro: [
      'South Korea fits a lot into a short trip: Joseon-era palaces and late-night food streets in Seoul, a busy port city and beaches on the south coast, granite mountains in the east and a volcanic island in the south, all linked by fast trains and short flights.',
      'Most first trips start in Seoul, with Gyeongbokgung Palace, the hanok lanes of Bukchon and the city’s markets, then head south to Busan for Haeundae Beach, the Jagalchi fish market and the painted houses of Gamcheon Culture Village. Jeju adds Hallasan and the sunrise peak of Seongsan Ilchulbong, while Gyeongju, Jeonju and Seoraksan are easy additions.',
      'Every South Korea trip is built by our specialists around your dates: choose your hotels, add a night, go private, or time your visit for cherry blossom at the Jinhae Gunhangje Festival (1–10 April) or for autumn colour on Seoraksan in October.',
    ],
    mosaic: [
      { image: 'mosaic-1', label: 'Gyeongbokgung Palace, Seoul' },
      { image: 'mosaic-2', label: 'Gamcheon Culture Village, Busan' },
      { image: 'mosaic-3', label: 'Bukchon Hanok Village, Seoul' },
    ],
  },
  bestTimeByMonth: [
    { month: 'Jan', level: 'good', temp: '2°', note: 'Coldest month; dry, clear' },
    { month: 'Feb', level: 'good', temp: '5°', note: 'Cold; Seollal holiday' },
    { month: 'Mar', level: 'good', temp: '11°', note: 'Cool spring, chilly nights' },
    { month: 'Apr', level: 'peak', temp: '18°', note: 'Cherry blossom season' },
    { month: 'May', level: 'peak', temp: '24°', note: 'Warm, green and mild' },
    { month: 'Jun', level: 'good', temp: '28°', note: 'Warm; rains from late June' },
    { month: 'Jul', level: 'rainy', temp: '29°', note: 'Jangma rains, humid' },
    { month: 'Aug', level: 'rainy', temp: '30°', note: 'Hottest; typhoons possible' },
    { month: 'Sep', level: 'good', temp: '26°', note: 'Chuseok; typhoon risk' },
    { month: 'Oct', level: 'peak', temp: '20°', note: 'Clear days, autumn colour' },
    { month: 'Nov', level: 'good', temp: '12°', note: 'Late foliage, turning cold' },
    { month: 'Dec', level: 'good', temp: '4°', note: 'Cold, dry winter days' },
  ],
  bestTimeTips: [
    { title: 'Mar – May: spring blossom', body: 'Korea’s tourism board recommends spring for sightseeing: mild days, cherry blossom in April and the Jinhae Gunhangje Festival from 1 to 10 April. March mornings and evenings are still cold.' },
    { title: 'Jun – Aug: hot and wet', body: 'Summer is the hottest and wettest season, with the jangma rains from late June through July and typhoons possible from June to October. It suits beach time in Busan and Jeju.' },
    { title: 'Sep – Feb: autumn colour, then winter', body: 'Autumn brings clear days and foliage, peaking on Seoraksan in late October. Winter (December to February) is cold and dry. Book early for Chuseok and Seollal, when Koreans travel home and many businesses close.' },
  ],
  whyBook: whyBook('South Korea’s cities, islands and seasons'),
  faq: [
    { q: 'Do Indian passport holders need a visa for South Korea?', a: 'South Korea’s entry rules for Indian travellers change from time to time, so we don’t publish a fixed rule here. Our visa desk confirms the current requirement for your dates when you enquire, and trips marked “Visa” include the paperwork.' },
    { q: 'What is the best time to visit South Korea?', a: 'Spring (March to May) and autumn (September to November) are the best times for sightseeing: mild weather, cherry blossom in April and autumn colour on Seoraksan in late October. Summer is hot and humid, with the jangma rains from late June through July and typhoons possible from June to October, while winter (December to February) is cold and dry.' },
    { q: 'How much does a South Korea trip cost from India?', a: 'Every South Korea trip is planned to your dates and budget: tell us what you want and we’ll send a free quote with hotels, transfers and sightseeing priced.' },
    { q: 'What is included in a South Korea trip?', a: 'Your quote lists exactly what it covers: hotels with breakfast, airport and inter-city transfers, the sightseeing in the itinerary and, where marked, meals, visa assistance or a guide. Flights, personal expenses and tips are not included unless stated.' },
    { q: 'Can I change the hotels or add nights?', a: 'Yes. Every trip can be customised: change hotel category, add or remove nights, switch to private transfers, or add places like Gyeongju, Jeonju or Seoraksan National Park.' },
  ],
  importantInfo: importantInfo('Seollal, Chuseok, cherry blossom season'),
  seasonalBanners: [],
  styles: ['family', 'honeymoon', 'luxury', 'adventure', 'customisable', 'festival'],
  buildYourOwnImage: 'mosaic-2',
  callbackImage: 'mosaic-1',
  accent: {
    color: '#1F6B63',
    onDark: '#8ED8C3',
    motif: { name: 'changsal lattice line', svg: MOTIF, size: 16 },
  },
  // "Roof-tile charcoal + logo yellow": the dark grey of Geunjeongjeon's roof tiles in the cover photo (public/
  // southkoera.jpg) with the yellow of the AsiaTripKart logo (#FEB112, read from public/brand/asiatripkart-horizontal.png:
  // "Trip" and the arrow mark): the standard page recoloured (theme.layout 'standard': same sections, same order, same
  // sizes), the cover's block and the facts strip included. It takes over from the dancheong accent above (the theme
  // redefines --dest-accent and turns the heading motif off, theme.ts). Contrast (WCAG 2.1): white on #343E4C 10.83:1,
  // on #222A35 14.48:1; #343E4C on the page #FCFCFD 10.56:1, on the tint 9.65:1; the yellow on #343E4C 5.94:1, on
  // #222A35 7.93:1; #2A1D06 on the yellow 9.02:1; heading words in the deeper amber #9A6500 on the page 4.82:1 (the
  // yellow is too pale as text on white). Text #1B212B 15.77:1, muted #5C6470 5.83:1.
  // Was "palace red" (kept on purpose, owner's request): accent #E4573F / white, highlight #FF8A75, headingWords
  // #B3261E, accentFill #CB4D38, the eyebrow line in the primary (kickerLinePrimary).
  theme: {
    primary: '#343E4C', primaryDark: '#222A35', accent: '#FEB112', accentInk: '#2A1D06', tint: '#F0F2F5', tintLine: '#D6DBE2', onPrimary: '#FFFFFF',
    pageBg: '#FCFCFD', ink: '#1B212B', muted: '#5C6470', line: '#E4E7EC', layout: 'standard', cover: true,
    // The facts strip's labels and icons in the primary and its border in the tint line; the "new trips" box's dashed
    // border in the tint line. The short line before eyebrows takes the accent (the yellow).
    factsInPrimary: true,
    emptyInTintLine: true,
    // On the charcoal blocks: highlight words, small labels and ticks in the yellow; the buttons and step circles
    // yellow with dark text, a little darker on hover (accentFill). Heading accent words on the page in the amber.
    highlight: '#FEB112',
    headingWords: '#9A6500',
    accentFill: '#FEB112',
    // Headings (section and block headings, the phone title) in Jost, 500, upright, letter-spacing 0 (Kashmir's
    // instance and rules); the cover word stays Anton.
    headingFont: 'jost',
  },
  seo: {
    title: 'South Korea Tour Packages 2026–27: Seoul, Busan, Jeju & More',
    description: 'Plan a South Korea trip from India: Seoul’s palaces and hanok lanes, Busan’s coast and Jeju’s volcanic island, in trips our specialists customise.',
    ogTitle: 'South Korea tours & trips 2026–27',
    ogDescription: 'Seoul’s palaces, Busan and Jeju, planned by South Korea specialists and fully customisable.',
  },
  analytics: { page: 'south-korea', callbackKey: 'atk:south-korea-callback' },
};
