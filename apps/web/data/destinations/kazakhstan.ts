// Kazakhstan. Packages, counts and prices come from the catalogue (lib/content.ts); nothing here is a
// price or a count (the catalogue has no Kazakhstan trips yet: the page shows the "new trips" card). Facts and their sources (research notes, 2026-11-18):
// - bestTime:
//   https://en.wikipedia.org/wiki/Almaty (climate table ‘Climate data for Almaty (1991–2020)’, sources Pogoda.ru / NOAA: mean daily max May 22.9, Jun 27.9, Sep 24.5, Oct 16.9 °C; precipitation Apr 112.4 mm wettest, Sep 27.8 mm driest)
//   https://eurasia.travel/kazakhstan/best-time/ (travel company guide: spring and autumn are the best seasons; autumn ‘arguably the best season to visit’; mountain lakes in autumn; southeast summers cooler and rainier, dry by August; skiing near Almaty in winter)
//   https://www.lonelyplanet.com/articles/best-time-to-visit-kazakhstan (returned 403 to fetch; search-result summaries of it and other guides agree on May–June and September–October, hiking June–September, skiing December–March, Charyn better outside the summer heat)
// - currency:
//   https://en.wikipedia.org/wiki/Kazakhstani_tenge (ISO KZT, symbol ₸, issued by the National Bank of Kazakhstan; introduced 15 November 1993)
// - bestTimeByMonth:
//   https://en.wikipedia.org/wiki/Almaty (climate table 1991–2020, Pogoda.ru / NOAA): temp column = Almaty mean daily maximum, rounded (Jan 0.5, Feb 2.7, Mar 9.9, Apr 17.8, May 22.9, Jun 27.9, Jul 30.5, Aug 29.7, Sep 24.5, Oct 16.9, Nov 8.1, Dec 2.0). Precipitation Jan 34.7, Feb 42.6, Mar 72.4, Apr 112.4 (wettest), May 98.7, Jun 59.0, Jul 42.9, Aug 33.5, Sep 27.8 (driest), Oct 49.8, Nov 55.3, Dec 44.3 mm. Almaty chosen because every main sight except Astana and Turkistan is a day trip from it.
//   https://en.wikipedia.org/wiki/Astana (for reference: Astana highs Jan −10.3, Jul 26.6 °C; much colder winters than Almaty)
//   https://www.timeanddate.com/holidays/kazakhstan/2027 (Nauryz 21 Mar; Nauryz holidays 22–23 Mar; day off 24 Mar 2027; Day of the Capital 6 Jul)
//   https://en.wikipedia.org/wiki/Medeu (Medeu cable car to Shymbulak ski resort)
//   Level choices: Apr marked rainy (112 mm, wettest); Jul/Aug ‘good’ not ‘hot’ (30–31 °C highs in Almaty); winter months ‘good’ for skiing rather than peak. ‘Mountain lakes open’ (Jun) and ‘hot in Charyn’ (Jul) are from the guide summaries above, not an official source.
// - bestTimeTips:
//   https://en.wikipedia.org/wiki/Almaty (climate table)
//   https://eurasia.travel/kazakhstan/best-time/
//   https://www.timeanddate.com/holidays/kazakhstan/2027 (Nauryz)
//   https://en.wikipedia.org/wiki/Medeu (Shymbulak)
//   Charyn midday-heat advice: search-result summaries of travel guides (no official source found).
// - faq:
//   Best-time answer: https://en.wikipedia.org/wiki/Almaty climate table; https://eurasia.travel/kazakhstan/best-time/
//   Visa answer deliberately states no rule (Thailand pattern, with “Visa” wording per the task). Cost answer is the owner’s fixed text (no {minPrice}, because Kazakhstan has no package yet).
//   Customise answer: Astana, Turkistan and Shymbulak sources under places.
// - mapCities:
//   https://en.wikipedia.org/wiki/Almaty (infobox 43°14′N 76°57′E = 43.233, 76.950)
//   https://en.wikipedia.org/wiki/Big_Almaty_Lake (43°03′02″N 76°59′06″E = 43.0506, 76.9850)
//   https://en.wikipedia.org/wiki/Charyn_Canyon (43°21′29″N 79°05′33″E = 43.3581, 79.0925)
//   https://trekkingclub.kz/eng/index.php?p=266 (Kolsai pin = First/Lower Kolsay lake start point 42.98443, 78.32479; Wikipedia’s park infobox 42°56′N 78°24′E is the park centre, not a lake)
//   https://en.wikipedia.org/wiki/Astana (infobox 51.133, 71.433)
//   https://en.wikipedia.org/wiki/Mausoleum_of_Khoja_Ahmed_Yasawi (Turkistan pin = mausoleum, 43.29778, 68.27083)
// - places:
//   https://en.wikipedia.org/wiki/Almaty (largest city; capital until 1997; Kok Tobe; Medeu; Ascension Cathedral in Panfilov Park)
//   https://en.wikipedia.org/wiki/Ascension_Cathedral,_Almaty (wooden, built without nails, completed 1907, Panfilov Park)
//   https://en.wikipedia.org/wiki/Medeu (1,691 m outdoor skating rink; cable car to Shymbulak)
//   https://en.wikipedia.org/wiki/Big_Almaty_Lake (2,511 m; Ile-Alatau National Park; main drinking-water source for Almaty, swimming prohibited)
//   https://en.wikipedia.org/wiki/Charyn_Canyon (about 200 km east of Almaty; 150–300 m deep in places; Valley of Castles the most popular section; Charyn National Park 2004)
//   https://en.wikipedia.org/wiki/Kolsay_Lakes_National_Park (Lower 1,818 m, Middle 2,252 m, Upper 2,850 m; Lake Kaindy 11 km east, formed 1911; guest-houses and campsites in Saty; park est. 2007)
//   https://en.wikipedia.org/wiki/Astana (capital moved from Almaty 10 Dec 1997; Baiterek observation tower about 105 m; Khan Shatyr; Palace of Peace and Reconciliation)
//   https://en.wikipedia.org/wiki/Mausoleum_of_Khoja_Ahmed_Yasawi (Turkistan; commissioned by Timur 1389; unfinished at his death in 1405; UNESCO 2003)
// - festivals:
//   https://www.timeanddate.com/holidays/kazakhstan/2027 (Nauryz 21 Mar public holiday, Nauryz holidays 22–23 Mar, day off 24 Mar; Day of the Capital 6 Jul public holiday)
//   https://en.wikipedia.org/wiki/Nowruz (spring-equinox new year)
//   ‘Busier hotels and transport’ around Nauryz is general travel advice, not from an official source; ‘capital holds its own celebrations’ is general, no specific events claimed.
// - discover:
//   https://en.wikipedia.org/wiki/Kazakhstan (ninth-largest country and largest landlocked country; Caspian Sea coastline; mountainous southern and eastern frontiers)
//   https://en.wikipedia.org/wiki/Trans-Ili_Alatau (northernmost range of the Tian Shan; Almaty at the foot of the range)
//   https://en.wikipedia.org/wiki/Almaty
//   https://en.wikipedia.org/wiki/Ascension_Cathedral,_Almaty
//   https://en.wikipedia.org/wiki/Medeu
//   https://en.wikipedia.org/wiki/Big_Almaty_Lake
//   https://en.wikipedia.org/wiki/Charyn_Canyon
//   https://en.wikipedia.org/wiki/Kolsay_Lakes_National_Park
//   https://www.timeanddate.com/holidays/kazakhstan/2027 (Nauryz)
// - motif:
//   https://en.wikipedia.org/wiki/Kazakh_ornaments
//   https://artandcrafts.cultural.kz/en/ (qoshqar müiiz – ram’s horn ornament: two spirals from a single stem)
//   https://kalpak-travel.com/blog/introduction-ornaments-central-asia/
// - accent:
//   Contrast computed locally with the WCAG 2.1 relative-luminance formula.
// Accent: A clear, deep blue for the open sky over the steppe and the Tian Shan lakes, paired with a warm gold for the sun and for Charyn Canyon’s rock in late light (the two colours of the owner’s brief; no flag, emblem or sun-and-eagle device is drawn). Contrast: #1D6FA3 on #FBF8F3 = 5.14:1; #F2C14E on #052943 = 8.91:1 (WCAG 2.1 relative-luminance formula).
// Photos: scripts/destination-photos/kazakhstan.json (credits in public/images/destinations/kazakhstan/CREDITS.md).
import { BUSINESS, importantInfo, whyBook } from './shared';
import type { DestinationConfig } from './types';

// koshkar-muiz (ram’s horn) line: Koshkar-muiz, the ram’s horn, is one of the oldest and most common Kazakh ornaments, used across Kazakh crafts: two spirals curling away from a single stem. Dra
const MOTIF = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="24" viewBox="0 0 48 24" fill="none" stroke="#1D6FA3" stroke-opacity=".18" stroke-width="1" stroke-linecap="round"><path d="M0 20h48"/><path d="M24 20v-6M24 14c-2-6-10-7-11-2-1 4 4 5 5 2M24 14c2-6 10-7 11-2 1 4-4 5-5 2"/></svg>`;

export const kazakhstan: DestinationConfig = {
  slug: 'kazakhstan',
  name: 'Kazakhstan',
  region: 'Central Asia',
  heading: { accentWords: 'tours & trips', year: '2026–27' },
  heroIntro: 'The turquoise water of Big Almaty Lake below the Tian Shan, the red rock towers of Charyn Canyon and the forested Kolsai Lakes, planned by Kazakhstan specialists and fully customisable.',
  searchWords: ['Almaty', 'Charyn Canyon', 'Kolsai Lakes', 'Adventure', 'Almaty + Astana'],
  askExample: 'e.g. Can we add Charyn Canyon and the Kolsai Lakes in mid-June?',
  hero: { image: 'hero', mobileImage: 'hero-mobile' },
  bestTime: 'May – Jun, Sep – Oct',
  currency: 'Kazakhstani Tenge (₸)',
  ...BUSINESS,
  places: {
    Almaty: { blurb: 'Kazakhstan’s largest city, below the Tian Shan: the wooden Ascension Cathedral in Panfilov Park, Kok Tobe hill and the Medeu rink, with a cable car up to Shymbulak.', image: 'mosaic-3' },
    'Big Almaty Lake': { blurb: 'A turquoise mountain lake at 2,511 m in Ile-Alatau National Park above Almaty; it supplies the city’s drinking water, so swimming is not allowed.', image: 'mosaic-1' },
    'Charyn Canyon': { blurb: 'Red sandstone cliffs along the Charyn River, about 200 km east of Almaty, 150–300 m deep in places; its best-known section is the Valley of Castles.', image: 'hero' },
    'Kolsai Lakes': { blurb: 'Three forest-ringed lakes in Kolsay Lakes National Park, from 1,818 m to 2,850 m, with guest-houses in Saty village and Lake Kaindy nearby.', image: 'mosaic-2' },
    Astana: { blurb: 'Kazakhstan’s capital since 1997, on the northern steppe: the 105 m Bayterek observation tower, the tent-shaped Khan Shatyr and the Palace of Peace and Reconciliation.', image: 'place-astana' },
    Turkistan: { blurb: 'A southern city around the Mausoleum of Khoja Ahmed Yasawi, commissioned by Timur in 1389, left unfinished at his death and a UNESCO World Heritage Site.' },
  },
  mapCities: ['Almaty', 'Big Almaty Lake', 'Charyn Canyon', 'Kolsai Lakes', 'Astana', 'Turkistan'],
  discover: {
    intro: [
      'Kazakhstan is the world’s largest landlocked country, running from the Caspian Sea to the mountains of its eastern border. Most trips focus on the south-east, where Almaty sits at the foot of the Trans-Ili Alatau, the northernmost range of the Tian Shan.',
      'Most first trips start in Almaty, the largest city, with the wooden Ascension Cathedral in Panfilov Park, the Kok Tobe hill and the Medeu skating rink, where a cable car climbs to the Shymbulak ski resort. Day trips reach Big Almaty Lake at 2,511 m, the Valley of Castles in Charyn Canyon, about 200 km east of the city, and the three Kolsai Lakes near Saty village.',
      'Every AsiaTripKart trip to Kazakhstan is planned by our specialists around your dates and budget: add the capital, Astana, for the Bayterek tower, travel south to the Yasawi mausoleum in Turkistan, ski at Shymbulak in winter, or time your trip for Nauryz around 21 March.',
    ],
    mosaic: [
      { image: 'mosaic-1', label: 'Big Almaty Lake' },
      { image: 'mosaic-2', label: 'Kolsai Lakes' },
      { image: 'mosaic-3', label: 'Almaty' },
    ],
  },
  bestTimeByMonth: [
    { month: 'Jan', level: 'good', temp: '1°', note: 'Coldest; ski at Shymbulak' },
    { month: 'Feb', level: 'good', temp: '3°', note: 'Cold, snowy mountains' },
    { month: 'Mar', level: 'good', temp: '10°', note: 'Nauryz 21 Mar; cool' },
    { month: 'Apr', level: 'rainy', temp: '18°', note: 'Wettest month in Almaty' },
    { month: 'May', level: 'peak', temp: '23°', note: 'Mild, green; some showers' },
    { month: 'Jun', level: 'peak', temp: '28°', note: 'Warm; mountain lakes open' },
    { month: 'Jul', level: 'good', temp: '31°', note: 'Warmest; hot in Charyn' },
    { month: 'Aug', level: 'good', temp: '30°', note: 'Warm and drier' },
    { month: 'Sep', level: 'peak', temp: '25°', note: 'Driest month; mild days' },
    { month: 'Oct', level: 'peak', temp: '17°', note: 'Autumn colours, cool nights' },
    { month: 'Nov', level: 'good', temp: '8°', note: 'Cold; quiet month' },
    { month: 'Dec', level: 'good', temp: '2°', note: 'Snow; ski season starts' },
  ],
  bestTimeTips: [
    { title: 'May – Jun, Sep – Oct: best seasons', body: 'Mild days in Almaty (around 23–28 °C in May and June, 17–25 °C in September and October), with green or autumn-coloured mountains for trips to Big Almaty Lake, Charyn Canyon and the Kolsai Lakes.' },
    { title: 'Jul – Aug: warm summer', body: 'Almaty averages 30–31 °C and August is drier. The mountain lakes stay cooler, but plan Charyn Canyon for early morning or late afternoon to avoid the midday heat.' },
    { title: 'Nov – Apr: cold, then wet', body: 'Daytime highs in Almaty stay around 0–3 °C from December to February, the season for skiing at Shymbulak. Spring arrives in March with Nauryz, and April is the wettest month.' },
  ],
  whyBook: whyBook('Kazakhstan’s mountains, lakes and cities'),
  faq: [
    { q: 'Do Indian passport holders need a visa for Kazakhstan?', a: 'Kazakhstan’s entry rules for Indian travellers change from time to time, so we don’t publish a fixed rule here. Our visa desk confirms the current requirement for your dates when you enquire, and trips marked “Visa” include the paperwork.' },
    { q: 'What is the best time to visit Kazakhstan?', a: 'May, June, September and October are the most comfortable months for Almaty and day trips to Big Almaty Lake, Charyn Canyon and the Kolsai Lakes: mild days and green or autumn-coloured mountains. July and August are warm (Almaty averages about 30 °C), December to February is cold and snowy, the season for skiing at Shymbulak, and April is the wettest month.' },
    { q: 'How much does a Kazakhstan trip cost from India?', a: 'Every Kazakhstan trip is planned to your dates and budget: tell us what you want and we’ll send a free quote with hotels, transfers and sightseeing priced.' },
    { q: 'What is included in a Kazakhstan trip?', a: 'Each quote lists exactly what it covers: hotels with breakfast, airport and inter-city transfers, the sightseeing in your itinerary and, where marked, meals, visa assistance or a guide. Flights, personal expenses and tips are not included unless stated.' },
    { q: 'Can I change the hotels or add nights?', a: 'Yes. Every Kazakhstan trip is built around you: choose your hotel category, add or remove nights, switch to private transfers, or add places like Astana, Turkistan or a winter day at Shymbulak.' },
  ],
  importantInfo: importantInfo('Nauryz, the summer holidays, New Year'),
  seasonalBanners: [],
  styles: ['adventure', 'family', 'honeymoon', 'luxury', 'customisable', 'budget'],
  buildYourOwnImage: 'mosaic-2',
  callbackImage: 'mosaic-1',
  accent: {
    color: '#1D6FA3',
    onDark: '#F2C14E',
    motif: { name: 'koshkar-muiz (ram’s horn) line', svg: MOTIF, size: 24 },
    heroShade: 0.45,
  },
  seo: {
    title: 'Kazakhstan Tour Packages 2026–27: Almaty, Charyn Canyon, Kolsai Lakes & More',
    description: 'Plan a Kazakhstan trip from India: Almaty below the Tian Shan, Big Almaty Lake, Charyn Canyon and the Kolsai Lakes, planned by our specialists to your dates.',
    ogTitle: 'Kazakhstan tours & trips 2026–27',
    ogDescription: 'Almaty, its mountain lakes and Charyn Canyon, planned by Kazakhstan specialists and fully customisable.',
  },
  analytics: { page: 'kazakhstan', callbackKey: 'atk:kazakhstan-callback' },
};
