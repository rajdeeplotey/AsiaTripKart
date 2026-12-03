// Georgia. Packages, counts and prices come from the catalogue (lib/content.ts); nothing here is a
// price or a count (the catalogue has no Georgia trips yet: the page shows the "new trips" card). Facts and their sources (research notes, 2026-11-18):
// - bestTime:
//   https://www.lonelyplanet.com/articles/first-time-guide-to-georgia (via search snippet; page returns 403 to fetch: shoulder months May and September outstanding for city visits; June–August best for mountains and hiking; winter: High Caucasus largely inaccessible)
//   https://www.lonelyplanet.com/articles/caucasus-seasons-georgia-round-year (via search snippet: grape harvest late September to late October is the focus of feasting in Kakheti)
//   https://en.wikipedia.org/wiki/Tbilisi (climate table 1991–2020: highs May 23.7, Jun 28.5, Sep 26.2, Oct 20.0; Jul 31.5, Aug 31.9 °C)
// - currency:
//   https://en.wikipedia.org/wiki/Georgian_lari (ISO 4217 GEL; sign ₾ unveiled by the National Bank of Georgia on 8 July 2014)
// - bestTimeByMonth:
//   https://en.wikipedia.org/wiki/Tbilisi (‘Climate data for Tbilisi (1991–2020)’, temperatures from Pogoda.ru.net, precipitation from NOAA): temp column = Tbilisi mean daily maximum, rounded (Jan 6.9, Feb 8.4, Mar 13.2, Apr 18.6, May 23.7, Jun 28.5, Jul 31.5, Aug 31.9, Sep 26.2, Oct 20.0, Nov 12.6, Dec 8.1). Precipitation: May 82.9 and Jun 84.0 mm wettest, Apr 63.8 mm; Jan 16.4, Feb 18.2, Dec 20.8 mm driest. Tbilisi chosen because every trip starts and stays there.
//   https://en.wikipedia.org/wiki/Stepantsminda (1,740 m; January mean −5.2 °C, July mean 14.4 °C: mountain notes for winter)
//   https://www.lonelyplanet.com/articles/first-time-guide-to-georgia (via search snippet: Jun–Aug best for mountains; winter High Caucasus largely inaccessible)
//   https://en.wikipedia.org/wiki/Rtveli (harvest late September in the east, mid-October in the west)
//   https://en.wikipedia.org/wiki/Tbilisoba (latter half of October)
//   Level choices: Jul/Aug marked ‘hot’ (Tbilisi highs 31.5–31.9 °C; travel guides cite 33–38 °C on hot days) rather than rainy; May kept ‘peak’ although it is one of the two wettest months (rain falls as showers; Lonely Planet rates May outstanding). Dec–Mar kept ‘good’ (not ‘rainy’: they are the driest months) for city breaks.
// - bestTimeTips:
//   https://en.wikipedia.org/wiki/Tbilisi
//   https://www.lonelyplanet.com/articles/first-time-guide-to-georgia
//   https://www.lonelyplanet.com/articles/caucasus-seasons-georgia-round-year
//   https://wtp.travel/travel-guides/georgia/weather/ (via search snippet: Jvari Pass on the Tbilisi–Kazbegi road can close for 2–5 days at a time in November–March because of snow and avalanche risk; used only for the general ‘depends on road conditions’ wording)
// - faq:
//   Best-time answer: https://en.wikipedia.org/wiki/Tbilisi climate table; https://www.lonelyplanet.com/articles/first-time-guide-to-georgia
//   Visa answer deliberately states no rule (Thailand pattern, with ‘trips marked “Visa”’ as instructed). Cost answer uses the owner’s no-package wording (no {minPrice}, no number) because the site has no Georgia package.
//   Included / customise answers adapted from Thailand’s wording for quotes rather than packages.
// - mapCities:
//   https://en.wikipedia.org/wiki/Tbilisi (infobox 41°43′21″N 44°47′33″E = 41.7225, 44.7925)
//   https://en.wikipedia.org/wiki/Stepantsminda (infobox 42°39′27″N 44°38′43″E = 42.6575, 44.64528; pin labelled ‘Kazbegi’; Gergeti Trinity Church itself is at 42.6625, 44.62028 per https://en.wikipedia.org/wiki/Gergeti_Trinity_Church)
//   https://en.wikipedia.org/wiki/Mtskheta (infobox 41°50′47″N 44°43′10″E = 41.84639, 44.71944)
//   https://en.wikipedia.org/wiki/Sighnaghi (infobox 41°37′07″N 45°55′18″E = 41.61861, 45.92167)
//   https://en.wikipedia.org/wiki/Batumi (infobox 41°38′45″N 41°38′30″E = 41.64583, 41.64167)
//   https://en.wikipedia.org/wiki/Kutaisi (infobox 42°15′0″N 42°42′0″E = 42.25, 42.70)
// - places:
//   https://en.wikipedia.org/wiki/Tbilisi (capital; Old Town; Narikala among main sights; name from sulphur springs)
//   https://en.wikipedia.org/wiki/Narikala (4th century; overlooks Tbilisi and the Mtkvari; ‘between the sulfur baths and the botanical gardens’)
//   https://en.wikipedia.org/wiki/Stepantsminda (157 km north of Tbilisi; Mount Kazbek immediately west; Gergeti Trinity Church the main landmark)
//   https://en.wikipedia.org/wiki/Gergeti_Trinity_Church (14th-century; 2,170 m; under Mount Kazbek)
//   https://en.wikipedia.org/wiki/Mtskheta (20 km north of Tbilisi; confluence of Kura and Aragvi; Historical Monuments of Mtskheta UNESCO 1994; Svetitskhoveli; Jvari 6th century)
//   https://en.wikipedia.org/wiki/Sighnaghi (Kakheti; overlooks the Alazani Valley with the Caucasus in the distance; 18th-century fortifications; Bodbe Monastery about 2 km away; wine region)
//   https://en.wikipedia.org/wiki/Batumi (capital of Adjara; Black Sea coast; seaside boulevard; Batumi Botanical Garden overlooking Batumi Bay)
//   https://en.wikipedia.org/wiki/Kutaisi (third-largest city; 221 km west of Tbilisi; Bagrati Cathedral early 11th century; Gelati Monastery UNESCO, a few km east)
//   https://en.wikipedia.org/wiki/Ananuri (on the Aragvi River, about 72 km from Tbilisi; two castles, 17th-century churches; UNESCO tentative list since 2007) — shown in mosaic-3, not a map pin
// - festivals:
//   https://en.wikipedia.org/wiki/Rtveli (traditional grape-harvest festival; late September in eastern Georgia, mid-October in western Georgia)
//   https://www.lonelyplanet.com/articles/caucasus-seasons-georgia-round-year (via search snippet: harvest late September to late October, feasting in Kakheti)
//   https://en.wikipedia.org/wiki/Tbilisoba (annual October festival, usually second half of October; first held 28 October 1979; concerts, traditional music and dancing in Old Tbilisi; harvest fair)
// - discover:
//   https://en.wikipedia.org/wiki/Tbilisi
//   https://en.wikipedia.org/wiki/Narikala
//   https://en.wikipedia.org/wiki/Mtskheta
//   https://en.wikipedia.org/wiki/Ananuri
//   https://en.wikipedia.org/wiki/Stepantsminda
//   https://en.wikipedia.org/wiki/Gergeti_Trinity_Church
//   https://en.wikipedia.org/wiki/Sighnaghi
//   https://en.wikipedia.org/wiki/Batumi (humid subtropical climate, Black Sea coast)
//   https://en.wikipedia.org/wiki/Kutaisi
//   https://en.wikipedia.org/wiki/Rtveli
//   https://en.wikipedia.org/wiki/Tbilisoba
// - accent:
//   Contrast computed locally with the WCAG 2.1 relative-luminance formula.
// Accent: A deep red-purple taken from Georgia’s red wine and the grapes of Kakheti (no flag or emblem; the flag’s red is a brighter cross-red, so this stays distinct), with a soft rosé tint for text on dark photos. Contrast: #8E1F3A on #FBF8F3 = 8.23:1; #E89AAB on #052943 = 6.86:1 (WCAG 2.1 relative-luminance formula).
// Photos: scripts/destination-photos/georgia.json (credits in public/images/destinations/georgia/CREDITS.md).
import { BUSINESS, importantInfo, whyBook } from './shared';
import type { DestinationConfig } from './types';

// vine line: A simple grapevine: Georgia’s wine culture and the vine scrolls carved into the stone of its old churches and on its wooden balconies. Drawn stroke-only as a re
const MOTIF = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="24" viewBox="0 0 48 24" fill="none" stroke="#8E1F3A" stroke-opacity=".18" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"><path d="M0 14c8-6 16 6 24 0s16 6 24 0"/><path d="M14 11c1-4 4-5 6-4"/><circle cx="32" cy="18" r="1.6"/><circle cx="35" cy="18" r="1.6"/><circle cx="33.5" cy="20.6" r="1.6"/></svg>`;

export const georgia: DestinationConfig = {
  slug: 'georgia',
  name: 'Georgia',
  region: 'Caucasus',
  heading: { accentWords: 'tours & trips', year: '2026–27' },
  heroIntro: 'Tbilisi’s old town below Narikala Fortress, the Gergeti Trinity Church under Mount Kazbek and the Kakheti wine town of Sighnaghi, planned by Georgia specialists and fully customisable.',
  searchWords: ['Tbilisi', 'Kazbegi', 'Wine tour', 'Honeymoon', 'Tbilisi + Kazbegi'],
  askExample: 'e.g. Can we add a night in Kazbegi and a wine day in Kakheti in late September?',
  hero: { image: 'hero', mobileImage: 'hero-mobile' },
  bestTime: 'May – Jun, Sep – Oct',
  currency: 'Georgian Lari (₾)',
  ...BUSINESS,
  places: {
    Tbilisi: { blurb: 'Georgia’s capital on the Mtkvari River: the 4th-century Narikala Fortress above an old town of wooden balconies and sulphur baths.', image: 'mosaic-1' },
    Kazbegi: { blurb: 'The mountain town of Stepantsminda, 157 km north of Tbilisi, where the 14th-century Gergeti Trinity Church stands at 2,170 m below Mount Kazbek.', image: 'hero' },
    Mtskheta: { blurb: 'Georgia’s old capital where the Aragvi meets the Kura, 20 km from Tbilisi; Svetitskhoveli Cathedral and the 6th-century Jvari Monastery are UNESCO-listed.' },
    Sighnaghi: { blurb: 'A hilltop wine town in Kakheti with 18th-century walls and views across the Alazani Valley to the Caucasus; Bodbe Monastery is 2 km away.', image: 'mosaic-2' },
    Batumi: { blurb: 'Capital of Adjara on the Black Sea coast, with a long seaside boulevard and a botanical garden above Batumi Bay.' },
    Kutaisi: { blurb: 'Georgia’s third-largest city, 221 km west of Tbilisi, with the 11th-century Bagrati Cathedral and the UNESCO-listed Gelati Monastery a few kilometres east.' },
  },
  mapCities: ['Tbilisi', 'Kazbegi', 'Mtskheta', 'Sighnaghi', 'Batumi', 'Kutaisi'],
  discover: {
    intro: [
      'Georgia lies between the Black Sea and the Greater Caucasus. In one compact country you can move from Tbilisi’s old town to high mountain valleys, the wine villages of Kakheti and the subtropical coast at Batumi, with Georgian food and wine all the way.',
      'Most first trips start in Tbilisi, where houses with wooden balconies and the sulphur baths sit below the 4th-century Narikala Fortress. Mtskheta, the old capital, is 20 km away. Heading north, the road passes Ananuri’s fortress on the Aragvi River on the way to Stepantsminda, where the 14th-century Gergeti Trinity Church stands at 2,170 m below Mount Kazbek.',
      'Every AsiaTripKart Georgia trip is planned by our Georgia specialists to your dates: add Sighnaghi and Kakheti’s vineyards, Kutaisi or Batumi, choose your hotels, or time your trip for Rtveli, the grape harvest from late September, or Tbilisoba in October.',
    ],
    mosaic: [
      { image: 'mosaic-1', label: 'Narikala and Old Tbilisi' },
      { image: 'mosaic-2', label: 'Sighnaghi, Kakheti' },
      { image: 'mosaic-3', label: 'Ananuri Fortress' },
    ],
  },
  bestTimeByMonth: [
    { month: 'Jan', level: 'good', temp: '7°', note: 'Coldest month; quiet city' },
    { month: 'Feb', level: 'good', temp: '8°', note: 'Cold; snow in the mountains' },
    { month: 'Mar', level: 'good', temp: '13°', note: 'Cool; spring arrives' },
    { month: 'Apr', level: 'good', temp: '19°', note: 'Mild; showers increase' },
    { month: 'May', level: 'peak', temp: '24°', note: 'Green and mild; some rain' },
    { month: 'Jun', level: 'peak', temp: '29°', note: 'Warm; mountain season opens' },
    { month: 'Jul', level: 'hot', temp: '32°', note: 'Hot city; good for hiking' },
    { month: 'Aug', level: 'hot', temp: '32°', note: 'Hottest month in Tbilisi' },
    { month: 'Sep', level: 'peak', temp: '26°', note: 'Warm; grape harvest begins' },
    { month: 'Oct', level: 'peak', temp: '20°', note: 'Rtveli and Tbilisoba' },
    { month: 'Nov', level: 'good', temp: '13°', note: 'Cool and quieter' },
    { month: 'Dec', level: 'good', temp: '8°', note: 'Cold; high roads snowy' },
  ],
  bestTimeTips: [
    { title: 'May – Jun, Sep – Oct: best seasons', body: 'Mild days in Tbilisi, with highs of about 24–29 °C in May and June and 20–26 °C in September and October. Spring is green; from late September the grape harvest fills Kakheti’s villages.' },
    { title: 'Jul – Aug: hot city, open mountains', body: 'Tbilisi averages highs of about 32 °C, so plan city walks for mornings and evenings. These are the most reliable months for walking and hiking around Kazbegi.' },
    { title: 'Nov – Mar: cold and quiet', body: 'Tbilisi is quiet, with daytime highs of 7–13 °C from November to March. Snow makes the high mountains harder to reach in winter, so a Kazbegi day depends on road conditions.' },
  ],
  whyBook: whyBook('Georgia’s cities, mountains and wine country'),
  faq: [
    { q: 'Do Indian passport holders need a visa for Georgia?', a: 'Georgia’s entry rules for Indian travellers change from time to time, so we don’t publish a fixed rule here. Our visa desk confirms the current requirement for your dates when you enquire, and trips marked “Visa” include the paperwork.' },
    { q: 'What is the best time to visit Georgia?', a: 'May, June, September and October are the most comfortable months: mild in Tbilisi, green in spring and harvest time in Kakheti in autumn. July and August are hot in the city (highs around 32 °C) but the best months for walks around Kazbegi, and November to March is cold, with snow in the high mountains.' },
    { q: 'How much does a Georgia trip cost from India?', a: 'Every Georgia trip is planned to your dates and budget: tell us what you want and we’ll send a free quote with hotels, transfers and sightseeing priced.' },
    { q: 'What is included in a Georgia trip?', a: 'Each quote lists exactly what it covers: hotels with breakfast, airport and inter-city transfers, the sightseeing you choose and, where marked, meals, visa assistance or a guide. Flights, personal expenses and tips are not included unless stated.' },
    { q: 'Can I change the hotels or add nights?', a: 'Yes. Every trip is planned around you: choose your hotel category, add or remove nights, switch to private transfers, or add places like Sighnaghi and Kakheti’s wine villages, Kutaisi or the Black Sea coast at Batumi.' },
  ],
  importantInfo: importantInfo('Christmas, New Year, the Rtveli harvest'),
  seasonalBanners: [],
  styles: ['family', 'honeymoon', 'adventure', 'luxury', 'customisable', 'budget'],
  buildYourOwnImage: 'mosaic-2',
  callbackImage: 'mosaic-3',
  accent: {
    color: '#8E1F3A',
    onDark: '#E89AAB',
    motif: { name: 'vine line', svg: MOTIF, size: 24 },
    heroShade: 0.25,
  },
  seo: {
    title: 'Georgia Tour Packages 2026–27: Tbilisi, Kazbegi, Sighnaghi & More',
    description: 'Plan a Georgia trip from India: Tbilisi’s old town, the Gergeti Trinity Church in Kazbegi and Sighnaghi’s wine country, tailored by our Georgia specialists.',
    ogTitle: 'Georgia tours & trips 2026–27',
    ogDescription: 'Tbilisi, Kazbegi and Kakheti’s wine country, planned by Georgia specialists and fully customisable.',
  },
  analytics: { page: 'georgia', callbackKey: 'atk:georgia-callback' },
};
