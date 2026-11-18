// Jordan. Packages, counts and prices come from the catalogue (lib/content.ts); nothing here is a
// price or a count (the catalogue has no Jordan trips yet: the page shows the "new trips" card). Facts and their sources (research notes, 2026-11-18):
// - bestTime:
//   https://international.visitjordan.com/blog/external/7625/best-time-to-go-to-petra-jordan/ (official Visit Jordan site, blog post: “The most comfortable months are March to May and September to November”)
//   Visit Jordan via search result summary: spring (March–May) and autumn (September–early November) usually most comfortable; summer very hot, especially in the Jordan Valley and the south
//   https://www.lonelyplanet.com/articles/best-time-to-visit-jordan (returns 403 to fetch; read via search snippet: spring and autumn best and busiest; 75% of annual rainfall falls December to February)
// - currency:
//   https://en.wikipedia.org/wiki/Jordanian_dinar (ISO 4217 JOD; symbol د.أ, often JD; issued by the Central Bank of Jordan). Shown as ‘(JOD)’ as the owner specified.
// - bestTimeByMonth:
//   https://en.wikipedia.org/wiki/Amman (climate table ‘East Amman, Amman Civil Airport’, elevation 779 m, 1989–2018, source Jordan Meteorological Department): temp column = Amman mean daily maximum, rounded (Jan 12.6, Feb 14.2, Mar 18.1, Apr 23.6, May 28.1, Jun 31.1, Jul 32.7, Aug 32.8, Sep 30.9, Oct 27.2, Nov 20.3, Dec 14.8). Rain: Jan 60.6, Feb 57.9, Dec 46.7, Mar 30.5, Nov 20.7, Oct 5.4, Jun–Sep ~0 mm. Amman chosen because almost every Jordan trip starts and ends there; Petra runs 1–3 °C cooler (Petra article table: Jan 11.0 … Aug 30.0 °C).
//   https://en.wikipedia.org/wiki/Aqaba (climate table 1991–2020, Jordan Meteorological Department: highs Jun 40.1, Jul 41.3, Aug 41.1, Sep 38.8, Dec 22.3 °C)
//   https://en.wikipedia.org/wiki/Dead_Sea (winter averages 20–23 °C, summer highs 32–39 °C, under 50 mm rain a year)
//   https://international.visitjordan.com/blog/external/7625/best-time-to-go-to-petra-jordan/ (spring and autumn busiest at Petra; summer afternoons frequently above 35 °C; winter cold snaps, rain and occasional snow; heavy rain can close the Siq)
//   https://www.timeanddate.com/holidays/jordan/2027 (Ramadan begins 8 Feb 2027, Eid al-Fitr 9–12 Mar 2027, Eid al-Adha 16–19 May 2027, all tentative)
//   https://www.petra.gov.jo/en/news/jerash-festival-preparations-complete-ahead-of-july-23-opening (Jerash Festival 2026: 23 July – 2 August)
//   Level choices: Jun–Aug marked ‘hot’ (Amman 31–33 °C, Aqaba 40–41 °C, no rain). Jan–Feb marked ‘rainy’ (wettest months in Amman). Dec marked ‘good’ (cold and showery in Amman/Petra but mild at the Dead Sea and Aqaba). Sep marked ‘peak’ to match the official Sep–Nov range, though Aqaba is still ~39 °C.
// - bestTimeTips:
//   https://international.visitjordan.com/blog/external/7625/best-time-to-go-to-petra-jordan/
//   https://en.wikipedia.org/wiki/Aqaba
//   https://en.wikipedia.org/wiki/Dead_Sea
//   https://www.lonelyplanet.com/articles/best-time-to-visit-jordan (search snippet: 75% of rain December–February)
// - faq:
//   Best-time answer: https://international.visitjordan.com/blog/external/7625/best-time-to-go-to-petra-jordan/, https://en.wikipedia.org/wiki/Aqaba and https://en.wikipedia.org/wiki/Dead_Sea
//   Visa answer deliberately states no rule (Thailand pattern, ‘trips marked “Visa”’ because Jordan has no packages yet). Jordan Pass not mentioned, as instructed. Cost answer is the owner’s wording, with no numbers.
// - mapCities:
//   https://en.wikipedia.org/wiki/Amman (infobox 31°56′59″N 35°55′58″E = 31.94972, 35.93278)
//   https://en.wikipedia.org/wiki/Jerash (infobox 32°16′50″N 35°53′50″E = 32.28056, 35.89722)
//   https://en.wikipedia.org/wiki/King_Hussein_Bin_Talal_Convention_Center (Dead Sea pin = the resort strip near Sweimeh, 31°43′17″N 35°35′22″E = 31.7214, 35.5894; the lake’s own infobox gives only 31°30′N 35°30′E)
//   https://en.wikipedia.org/wiki/Petra (infobox 30°19′43″N 35°26′31″E = 30.32861, 35.44194)
//   https://en.wikipedia.org/wiki/Wadi_Rum (infobox 29°35′35″N 35°25′12″E = 29.59306, 35.42000)
//   https://en.wikipedia.org/wiki/Aqaba (infobox 29°31′55″N 35°00′20″E = 29.53194, 35.00556)
// - places:
//   https://en.wikipedia.org/wiki/Amman (capital; Roman Theatre, 2nd century AD)
//   https://en.wikipedia.org/wiki/Amman_Citadel (Citadel Hill towers over Downtown; Roman Great Temple, often called the Temple of Hercules; Umayyad palace complex; Roman Theatre below Citadel Hill)
//   https://en.wikipedia.org/wiki/Jerash (about 48.3 km north of Amman; Oval Forum with Ionic colonnade; Cardo; Hadrian’s Arch, AD 129–130; South and North theatres)
//   https://en.wikipedia.org/wiki/Dead_Sea (surface 439.78 m below sea level in 2025, lowest land on Earth; bathers float; resort hotels near the King Hussein Bin Talal Convention Center)
//   https://en.wikipedia.org/wiki/King_Hussein_Bin_Talal_Convention_Center (eastern shore of the Dead Sea, near Sweimeh)
//   https://en.wikipedia.org/wiki/Petra (Nabataean capital from the 2nd century BC; UNESCO 1985; the Siq; Al-Khazneh; Ad Deir, the Monastery; Wadi Musa)
//   https://en.wikipedia.org/wiki/Wadi_Rum (valley cut into sandstone and granite in southern Jordan; UNESCO 2011, Wadi Rum Protected Area, mixed site; Zalabieh Bedouin camps, 4x4 tours, hiking; about 60 km east of Aqaba)
//   https://en.wikipedia.org/wiki/Aqaba (Jordan’s only coastal city, northern tip of the Red Sea on the Gulf of Aqaba, coral reefs and diving)
// - festivals:
//   https://www.petra.gov.jo/en/news/jerash-festival-preparations-complete-ahead-of-july-23-opening (Jordan News Agency: 40th edition, 23 July – 2 August 2026, events in Jerash, Amman and other governorates)
//   https://en.wikipedia.org/wiki/Jerash (Jerash Festival of Culture and Arts first held 1981; summer programme of dance, music and theatre)
//   https://www.timeanddate.com/holidays/jordan/2027 (Ramadan begins 8 Feb; Eid al-Fitr 9 Mar plus holidays 10–12 Mar; Eid al-Adha 16 May plus holidays 17–19 May; all tentative)
//   https://en.wikipedia.org/wiki/Ramadan (fasting from dawn to sunset)
// - discover:
//   https://en.wikipedia.org/wiki/Aqaba (Jordan’s only coastal city, Red Sea)
//   https://en.wikipedia.org/wiki/Dead_Sea
//   https://en.wikipedia.org/wiki/Amman (Roman Theatre)
//   https://en.wikipedia.org/wiki/Amman_Citadel (Roman, Byzantine and Umayyad remains)
//   https://en.wikipedia.org/wiki/Jerash
//   https://en.wikipedia.org/wiki/Petra
//   https://en.wikipedia.org/wiki/Wadi_Rum
//   https://www.petra.gov.jo/en/news/jerash-festival-preparations-complete-ahead-of-july-23-opening
// - motif:
//   https://padc.pdtra.gov.jo/en/sitesdtls/18/The-Street-of-Facades (Petra Development & Tourism Region Authority: tombs with vertical facades and crow-stepped attics)
//   https://publication.doa.gov.jo/uploads/publications/216/ADAJ%2060%20English-367-385.pdf (Annual of the Department of Antiquities of Jordan: ‘crow’s steps’ as stepped elements topping the facade; read via search summary)
// - accent:
//   Contrast computed locally with the WCAG 2.1 relative-luminance formula.
// Accent: A deep rose-red taken from the sandstone that Petra’s tombs are carved from (no flag or emblem), with a pale rose-sand tint for text on dark photos. Contrast: #A4473A on #FBF8F3 = 5.60:1; #EFAE98 on #052943 = 7.96:1 (WCAG 2.1 relative-luminance formula). More pink-brown than Vietnam’s #B23A1E, so the two pages read differently.
// Photos: scripts/destination-photos/jordan.json (credits in public/images/destinations/jordan/CREDITS.md).
import { BUSINESS, importantInfo, whyBook } from './shared';
import type { DestinationConfig } from './types';

// Nabataean crow-step line: Many of Petra’s tomb facades, such as those on the Street of Facades, are topped by ‘crow-step’ attics: rows of small stepped pyramids. It is purely geometric, 
const MOTIF = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="14" viewBox="0 0 32 14" fill="none" stroke="#A4473A" stroke-opacity=".2" stroke-width="1" stroke-linejoin="round"><path d="M0 13h6v-3h3V7h3V4h8v3h3v3h3v3h6"/></svg>`;

export const jordan: DestinationConfig = {
  slug: 'jordan',
  name: 'Jordan',
  region: 'Middle East',
  heading: { accentWords: 'tours & trips', year: '2026–27' },
  heroIntro: 'Petra’s rock-cut tombs and Monastery, the red sandstone valleys of Wadi Rum, the Roman streets of Jerash and a float in the Dead Sea, planned by Jordan specialists and fully customisable.',
  searchWords: ['Petra', 'Wadi Rum', 'Dead Sea', 'Family', 'Amman + Petra'],
  askExample: 'e.g. Can we spend two days in Petra and a night in Wadi Rum in late October?',
  hero: { image: 'hero', mobileImage: 'hero-mobile' },
  bestTime: 'Mar – May, Sep – Nov',
  currency: 'Jordanian Dinar (JOD)',
  ...BUSINESS,
  places: {
    Amman: { blurb: 'Jordan’s capital: the 2nd-century Roman Theatre downtown and, above it, the Citadel with its Roman temple columns and an Umayyad palace.', image: 'mosaic-3' },
    Jerash: { blurb: 'The ruins of Roman Gerasa, about 48 km north of Amman: the colonnaded Oval Plaza, the long Cardo street, Hadrian’s Arch and two theatres.', image: 'mosaic-2' },
    'Dead Sea': { blurb: 'The lowest land on Earth, about 440 m below sea level: the water is so salty you float, and resort hotels line the Jordanian shore near Sweimeh.' },
    Petra: { blurb: 'The Nabataean capital, carved into sandstone cliffs and a UNESCO World Heritage Site: walk the narrow Siq to the Treasury, then climb to the Monastery (Ad Deir).', image: 'mosaic-1' },
    'Wadi Rum': { blurb: 'A UNESCO-listed desert valley of sandstone and granite mountains in southern Jordan, explored by 4x4 or on foot, with nights in Bedouin camps.', image: 'hero' },
    Aqaba: { blurb: 'Jordan’s only coastal city, on the Gulf of Aqaba at the northern tip of the Red Sea, known for its coral reefs and diving; Wadi Rum is about 60 km away.' },
  },
  mapCities: ['Amman', 'Jerash', 'Dead Sea', 'Petra', 'Wadi Rum', 'Aqaba'],
  discover: {
    intro: [
      'Jordan is a compact country in the Middle East, with the Dead Sea along its western edge and a short stretch of Red Sea coast at Aqaba in the south. In one trip you can see Nabataean, Roman and early Islamic sites, open desert and two very different seas.',
      'Most trips start in Amman, the capital, with the Roman Theatre and the hilltop Citadel, and a day trip north to the Roman city of Jerash. The road south leads to Petra, the Nabataean capital carved into sandstone cliffs, then to Wadi Rum’s sandstone and granite valleys for a night in a Bedouin camp. Many trips end floating in the Dead Sea or on the coral reefs at Aqaba.',
      'Every AsiaTripKart Jordan trip is built by our specialists and can be changed: spend a second day at Petra, add a night in Wadi Rum, finish at a Dead Sea resort or in Aqaba, or time your visit for the Jerash Festival in late July and early August.',
    ],
    mosaic: [
      { image: 'mosaic-1', label: 'The Monastery, Petra' },
      { image: 'mosaic-2', label: 'Oval Plaza, Jerash' },
      { image: 'mosaic-3', label: 'Amman Citadel' },
    ],
  },
  bestTimeByMonth: [
    { month: 'Jan', level: 'rainy', temp: '13°', note: 'Coldest; showers, rare snow' },
    { month: 'Feb', level: 'rainy', temp: '14°', note: 'Wet; Ramadan from ~8 Feb' },
    { month: 'Mar', level: 'peak', temp: '18°', note: 'Spring; Eid al-Fitr ~9 Mar' },
    { month: 'Apr', level: 'peak', temp: '24°', note: 'Mild; busiest at Petra' },
    { month: 'May', level: 'peak', temp: '28°', note: 'Warm; Eid al-Adha ~16 May' },
    { month: 'Jun', level: 'hot', temp: '31°', note: 'Hot; Aqaba near 40°' },
    { month: 'Jul', level: 'hot', temp: '33°', note: 'Hottest; Jerash Festival' },
    { month: 'Aug', level: 'hot', temp: '33°', note: 'Very hot, dry; 41° Aqaba' },
    { month: 'Sep', level: 'peak', temp: '31°', note: 'Heat easing, still dry' },
    { month: 'Oct', level: 'peak', temp: '27°', note: 'Warm and mostly dry' },
    { month: 'Nov', level: 'peak', temp: '20°', note: 'Cooler; first rains' },
    { month: 'Dec', level: 'good', temp: '15°', note: 'Cold; mild Dead Sea, Aqaba' },
  ],
  bestTimeTips: [
    { title: 'Mar – May, Sep – Nov: best seasons', body: 'Mild, mostly dry days for walking Petra, the Siq and the Monastery climb, and for a night in Wadi Rum. These are also Petra’s busiest months, so book hotels early.' },
    { title: 'Jun – Aug: hot and dry', body: 'Afternoons at Petra often pass 35 °C and Aqaba averages over 40 °C, with no rain. Start sightseeing early; Petra is quieter in summer.' },
    { title: 'Dec – Feb: cool and wet', body: 'Most of the year’s rain falls in winter. Amman and Petra are cold, with occasional snow, and heavy rain can briefly close the Siq, while the Dead Sea and Aqaba stay mild at about 20–23 °C.' },
  ],
  whyBook: whyBook('Jordan’s ancient sites, deserts and seasons'),
  faq: [
    { q: 'Do Indian passport holders need a visa for Jordan?', a: 'Jordan’s entry rules for Indian travellers change from time to time, so we don’t publish a fixed rule here. Our visa desk confirms the current requirement for your dates when you enquire, and trips marked “Visa” include the paperwork.' },
    { q: 'What is the best time to visit Jordan?', a: 'March to May and September to November are the most comfortable months for Amman, Petra and Wadi Rum: mild and mostly dry. June to August is hot (Aqaba averages over 40 °C in July and August), and December to February is cold and wet in Amman and Petra, though the Dead Sea and Aqaba stay mild.' },
    { q: 'How much does a Jordan trip cost from India?', a: 'Every Jordan trip is planned to your dates and budget: tell us what you want and we’ll send a free quote with hotels, transfers and sightseeing priced.' },
    { q: 'What is included in a Jordan package?', a: 'Each quote lists exactly what it covers: hotels with breakfast, airport and inter-city transfers, the sightseeing you choose (such as Petra, Wadi Rum or Jerash) and, where marked, meals, visa assistance or a tour manager. Flights, personal expenses and tips are not included unless stated.' },
    { q: 'Can I change the hotels or add nights?', a: 'Yes. Every Jordan trip is built to order: choose your hotels, add or remove nights, switch to private transfers, or add a night in a Wadi Rum camp, a Dead Sea resort stay or diving in Aqaba.' },
  ],
  importantInfo: importantInfo('Easter, Christmas, New Year, the spring and autumn peaks'),
  seasonalBanners: [],
  styles: ['family', 'adventure', 'honeymoon', 'luxury', 'customisable', 'pilgrimage'],
  buildYourOwnImage: 'mosaic-2',
  callbackImage: 'mosaic-1',
  accent: {
    color: '#A4473A',
    onDark: '#EFAE98',
    motif: { name: 'Nabataean crow-step line', svg: MOTIF, size: 14 },
    heroShade: 0.25,
  },
  seo: {
    title: 'Jordan Tour Packages 2026–27: Petra, Wadi Rum, Dead Sea & More',
    description: 'Plan a Jordan trip from India: Petra’s rock-cut Monastery, a night in Wadi Rum’s desert, Roman Jerash and the Dead Sea, built by our specialists to your dates.',
    ogTitle: 'Jordan tours & trips 2026–27',
    ogDescription: 'Petra, Wadi Rum, Jerash and the Dead Sea, planned by Jordan specialists and fully customisable.',
  },
  analytics: { page: 'jordan', callbackKey: 'atk:jordan-callback' },
};
