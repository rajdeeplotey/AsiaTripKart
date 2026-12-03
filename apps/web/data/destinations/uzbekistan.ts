// Uzbekistan. Packages, counts and prices come from the catalogue (lib/content.ts, country "Uzbekistan"); nothing here is a
// price or a count. Facts and their sources (research notes, 2026-11-18):
// - bestTime:
//   https://en.wikipedia.org/wiki/Samarkand (climate table 1991–2020: highs Apr 21.4, May 27.0, Sep 28.6, Oct 22.0 °C; rain Sep 2.7, Oct 16.0 mm vs Mar 73.2 mm)
//   https://en.wikipedia.org/wiki/Bukhara (climate table 1991–2020: Jul high 37.3 °C)
//   https://uzbekistan.travel/en/i/travel-tips/ (Uzbekistan’s official tourism site: spring and autumn are “the velvet season”; summer chillya “40 days of sweltering and windless heat”, after 20 June until early August; winter chillya mid-December to almost the end of January)
//   https://www.lonelyplanet.com/articles/best-time-to-visit-uzbekistan (via search snippet; page returns 403 to fetch: comfortable weather March to early June, prices rise in spring; autumn fruit and melons; winter quieter and cheaper)
// - currency:
//   https://en.wikipedia.org/wiki/Uzbekistani_som (ISO 4217 UZS; issued by the Central Bank of the Republic of Uzbekistan; no separate symbol listed, so the ISO code is shown in brackets as the owner specified)
// - bestTimeByMonth:
//   https://en.wikipedia.org/wiki/Samarkand (climate table ‘Climate data for Samarkand (1991–2020)’, source Pogoda.ru.net/NOAA): temp column = Samarkand mean daily maximum, rounded (Jan 7.3, Feb 9.5, Mar 15.2, Apr 21.4, May 27.0, Jun 32.4, Jul 34.5, Aug 33.3, Sep 28.6, Oct 22.0, Nov 14.4, Dec 9.1). Precipitation: Mar 73.2 (wettest), Feb 52.2, Jan 41.1, Nov 40.3, Dec 39.2, Jun–Sep 1.6–6.8 mm. Samarkand chosen because the package spends 3 of 7 nights there.
//   https://en.wikipedia.org/wiki/Bukhara (Bukhara highs: Jun 36.0, Jul 37.3, Aug 35.6 °C)
//   https://en.wikipedia.org/wiki/Tashkent (Tashkent highs, close to Samarkand’s: Jan 7.2 … Jul 35.9 … Dec 8.6 °C)
//   https://uzbekistan.travel/en/i/travel-tips/ (summer chillya after 20 June to early August; winter chillya from mid-December)
//   https://www.timeanddate.com/holidays/uzbekistan/2027 (Nowruz public holiday 21 March 2027)
//   https://uzbekistan.travel/en/o/bukhara-host-international-silk-and-spices-festival/ (Silk and Spices Festival 6–8 June 2025)
//   May/Jun level choice: May is listed as peak (27 °C in Samarkand); June is marked ‘hot’ because Bukhara averages 36 °C.
// - bestTimeTips:
//   https://en.wikipedia.org/wiki/Samarkand
//   https://en.wikipedia.org/wiki/Bukhara
//   https://uzbekistan.travel/en/i/travel-tips/
//   https://www.lonelyplanet.com/articles/best-time-to-visit-uzbekistan (busy/pricier in spring; advice to book trains around Navruz came from travel-guide search results summarising Navruz demand on the Samarkand/Bukhara high-speed trains)
// - faq:
//   Best-time answer: https://en.wikipedia.org/wiki/Samarkand and https://en.wikipedia.org/wiki/Bukhara climate tables; https://uzbekistan.travel/en/i/travel-tips/
//   Visa answer deliberately states no rule (Thailand pattern). Cost answer uses {minPrice} only.
//   Customise answer: Khiva and Shakhrisabz sources under places.
// - mapCities:
//   https://en.wikipedia.org/wiki/Tashkent (infobox 41°18′40″N 69°16′47″E = 41.31111, 69.27972)
//   https://en.wikipedia.org/wiki/Registan (Samarkand pin = Registan, 39°39′17″N 66°58′32″E = 39.65472, 66.97556; city infobox gives 39.65472, 66.97583)
//   https://en.wikipedia.org/wiki/Bukhara (infobox 39°46′00″N 64°25′23″E = 39.76667, 64.42306)
//   https://en.wikipedia.org/wiki/Itchan_Kala (Khiva pin = Itchan Kala, 41°22′42″N 60°21′50″E = 41.37833, 60.36389)
//   https://en.wikipedia.org/wiki/Shahrisabz (infobox 39°03′N 66°50′E = 39.050, 66.833)
// - places:
//   https://en.wikipedia.org/wiki/Tashkent (capital and largest city)
//   https://en.wikipedia.org/wiki/Hazrati_Imam_Complex (in the ‘Old City’ part of Tashkent)
//   https://en.wikipedia.org/wiki/Tashkent_Metro (“Each station contains original works of art, and is based on a particular theme”)
//   https://en.wikipedia.org/wiki/Samarkand (UNESCO 2001, ‘Samarkand – Crossroads of Cultures’)
//   https://en.wikipedia.org/wiki/Registan (three madrasas: Ulugh Beg 1417–1420, Sher-Dor 1619–1636, Tilya-Kori 1646–1660)
//   https://en.wikipedia.org/wiki/Shah-i-Zinda (necropolis in north-eastern Samarkand)
//   https://en.wikipedia.org/wiki/Gur-e-Amir (mausoleum of Timur)
//   https://en.wikipedia.org/wiki/Bukhara (Historic Centre UNESCO 1993; Po-i-Kalyan; Ark; Lyab-i Hauz ensemble 1568–1622)
//   https://en.wikipedia.org/wiki/Kalyan_minaret (built 1127, part of the Po-i-Kalyan complex, 45.6 m)
//   https://en.wikipedia.org/wiki/Itchan_Kala (walled inner town of Khiva, UNESCO 1990, mud-brick walls, unfinished Kalta Minor minaret)
//   https://en.wikipedia.org/wiki/Khiva (nearest airport Urgench International Airport)
//   https://en.wikipedia.org/wiki/Shahrisabz (Timur born in Kesh, the city’s former name; about 80 km south of Samarkand; Ak-Saray summer palace, parts of its gate towers survive; UNESCO 2000, on the In Danger list since 2016)
// - festivals:
//   https://www.timeanddate.com/holidays/uzbekistan/2027 (Nowruz public holiday, 21 March)
//   https://en.wikipedia.org/wiki/Nowruz (public holiday in Uzbekistan; spring equinox new year)
//   https://uzbekistan.travel/en/o/bukhara-host-international-silk-and-spices-festival/ (“From 6 to 8 June, 2025, Bukhara will host the annual Silk and Spices Festival”: spice fairs, folk and applied arts, gala concerts, ethno-fashion shows)
//   https://www.advantour.com/uzbekistan/festivals/silk-and-spices.htm and other search results (traditionally late May to early June; 23–26 May in 2024)
//   Sharq Taronalari (Samarkand, biennial, late August; 13th edition 26–30 Aug 2024) was left out: the next edition after 2026 would fall in 2028, outside the 2026–27 window. Source: https://en.wikipedia.org/wiki/Sharq_Taronalari
// - discover:
//   https://en.wikipedia.org/wiki/Samarkand (UNESCO 2001)
//   https://en.wikipedia.org/wiki/Bukhara (UNESCO 1993)
//   https://en.wikipedia.org/wiki/Itchan_Kala (UNESCO 1990)
//   https://en.wikipedia.org/wiki/Hazrati_Imam_Complex
//   https://en.wikipedia.org/wiki/Tashkent_Metro
//   https://en.wikipedia.org/wiki/Afrosiyob_(train) (Tashkent–Samarkand–Bukhara; Tashkent–Samarkand about 2 h 08 min)
//   https://en.wikipedia.org/wiki/Registan
//   https://en.wikipedia.org/wiki/Shah-i-Zinda
//   https://en.wikipedia.org/wiki/Kalyan_minaret (1127)
//   https://en.wikipedia.org/wiki/Shahrisabz
//   https://uzbekistan.travel/en/o/bukhara-host-international-silk-and-spices-festival/
// - accent:
//   Contrast computed locally with the WCAG 2.1 relative-luminance formula.
// Accent: A deep cobalt-turquoise taken from the glazed tilework of Samarkand’s and Bukhara’s domes and portals (no flag or emblem), with a lighter turquoise, the colour of the domes themselves, for text on dark photos. Contrast: #1B6A8F on #FBF8F3 = 5.66:1; #5FD0D3 on #052943 = 8.15:1 (WCAG 2.1 relative-luminance formula).
// Photos: scripts/destination-photos/uzbekistan.json (credits in public/images/destinations/uzbekistan/CREDITS.md).
import { BUSINESS, importantInfo, whyBook } from './shared';
import type { DestinationConfig } from './types';

// eight-point tile star (girih line): The eight-pointed star made of two overlapping squares (one rotated 45°) is one of the most common geometric figures in the tile panels and carved grilles of Ce
const MOTIF = `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="#1B6A8F" stroke-opacity=".16" stroke-width="1" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12"/><rect x="8" y="8" width="12" height="12" transform="rotate(45 14 14)"/><circle cx="14" cy="14" r="2.4"/></svg>`;

export const uzbekistan: DestinationConfig = {
  slug: 'uzbekistan',
  name: 'Uzbekistan',
  catalogCountry: 'Uzbekistan',
  region: 'Central Asia',
  heading: { accentWords: 'tours & trips', year: '2026–27' },
  heroIntro: 'The tiled madrasas of Samarkand’s Registan, Bukhara’s Kalyan Minaret and Lyab-i Hauz pool, and Tashkent’s Hazrati Imam complex, planned by Uzbekistan specialists and fully customisable.',
  packagePhotos: { 'silk-road-samarkand-bukhara': ['mosaic-1', 'mosaic-2', 'mosaic-3'] },
  searchWords: ['Samarkand', 'Bukhara', 'Silk Road', 'Luxury', 'Samarkand + Bukhara'],
  askExample: 'e.g. Can we add a night in Khiva and travel in late September?',
  hero: { image: 'hero', mobileImage: 'hero-mobile' },
  bestTime: 'Apr – May, Sep – Oct',
  currency: 'Uzbekistani Som (UZS)',
  ...BUSINESS,
  places: {
    Tashkent: { blurb: 'Uzbekistan’s capital and largest city: the Hazrati Imam complex in the old city, and a metro whose stations each carry their own artwork.', image: 'mosaic-3' },
    Samarkand: { blurb: 'A UNESCO-listed Silk Road city: the three tiled madrasas of the Registan, the Shah-i-Zinda necropolis and Timur’s Gur-e-Amir mausoleum.', image: 'mosaic-1' },
    Bukhara: { blurb: 'A UNESCO-listed old town around the 12th-century Kalyan Minaret and Po-i-Kalyan complex, the Ark fortress and the Lyab-i Hauz pool.', image: 'mosaic-2' },
    Khiva: { blurb: 'Its walled inner town, Itchan Kala, keeps mud-brick walls, madrasas and the unfinished, tiled Kalta Minor minaret; the nearest airport is Urgench.' },
    Shakhrisabz: { blurb: 'Timur’s birthplace, about 80 km south of Samarkand, with the surviving gate towers of his Ak-Saray summer palace.' },
  },
  mapCities: ['Tashkent', 'Samarkand', 'Bukhara', 'Khiva', 'Shakhrisabz'],
  discover: {
    intro: [
      'Uzbekistan lies at the heart of the old Silk Road in Central Asia. Its oasis cities of Samarkand, Bukhara and Khiva still keep centuries-old madrasas, minarets and mausoleums, and the historic centre of each is a UNESCO World Heritage Site.',
      'Most first trips start in Tashkent, the capital, with the Hazrati Imam complex in the old city and metro stations that each carry their own artwork. The high-speed Afrosiyob train runs on to Samarkand, about two hours away, for the three madrasas of the Registan and the Shah-i-Zinda necropolis, then to Bukhara, where the 12th-century Kalyan Minaret rises over the Po-i-Kalyan complex.',
      'Every AsiaTripKart package is built by our Uzbekistan specialists and can be changed: swap a hotel, add a night, take a day trip to Shakhrisabz or add Khiva’s walled old town, or time your trip for Navruz on 21 March or Bukhara’s Silk and Spices Festival in late May or early June.',
    ],
    mosaic: [
      { image: 'mosaic-1', label: 'Registan, Samarkand' },
      { image: 'mosaic-2', label: 'Kalyan Mosque, Bukhara' },
      { image: 'mosaic-3', label: 'Hazrati Imam, Tashkent' },
    ],
  },
  bestTimeByMonth: [
    { month: 'Jan', level: 'good', temp: '7°', note: 'Coldest month; quiet sights' },
    { month: 'Feb', level: 'good', temp: '10°', note: 'Cold; wetter late winter' },
    { month: 'Mar', level: 'good', temp: '15°', note: 'Navruz 21 Mar; showery' },
    { month: 'Apr', level: 'peak', temp: '21°', note: 'Mild days; busy season' },
    { month: 'May', level: 'peak', temp: '27°', note: 'Warm; Silk & Spices festival' },
    { month: 'Jun', level: 'hot', temp: '32°', note: 'Hot; chillya after 20 June' },
    { month: 'Jul', level: 'hot', temp: '35°', note: 'Hottest; 37° in Bukhara' },
    { month: 'Aug', level: 'hot', temp: '33°', note: 'Very hot and dry' },
    { month: 'Sep', level: 'peak', temp: '29°', note: 'Warm, dry; melon season' },
    { month: 'Oct', level: 'peak', temp: '22°', note: 'Mild and mostly dry' },
    { month: 'Nov', level: 'good', temp: '14°', note: 'Cool; rain returns' },
    { month: 'Dec', level: 'good', temp: '9°', note: 'Cold; winter chillya begins' },
  ],
  bestTimeTips: [
    { title: 'Apr – May, Sep – Oct: best seasons', body: 'Mild, sunny and mostly dry days in Tashkent, Samarkand and Bukhara, which makes these the busiest months on the Silk Road route. Book trains and hotels early, especially around Navruz on 21 March.' },
    { title: 'Jun – Aug: hot and dry', body: 'Daytime highs average 32–35 °C in Samarkand and 36–37 °C in Bukhara, with almost no rain. Plan sightseeing for early morning and evening, especially during the summer chillya from late June to early August.' },
    { title: 'Nov – Mar: cool to cold, quieter', body: 'Rain returns from November and December to February is cold, with single-digit daytime highs, but the main sights are quiet. March warms up with spring showers and the Navruz holiday.' },
  ],
  whyBook: whyBook('Uzbekistan’s Silk Road cities and seasons'),
  faq: [
    { q: 'Do Indian passport holders need a visa for Uzbekistan?', a: 'Uzbekistan’s entry rules for Indian travellers change from time to time, so we don’t publish a fixed rule here. Our visa desk confirms the current requirement for your dates when you enquire, and packages marked “Visa” include the paperwork.' },
    { q: 'What is the best time to visit Uzbekistan?', a: 'April, May, September and October are the most comfortable months for Tashkent, Samarkand and Bukhara: mild, sunny and mostly dry. March brings spring showers and Navruz on 21 March, June to August is very hot and dry (Bukhara averages 36–37 °C in July), and December to February is cold but quiet.' },
    { q: 'How much does an Uzbekistan trip cost from India?', a: 'Our Uzbekistan packages start from {minPrice} per person on twin sharing for hotels, transfers and sightseeing. Flights are optional and quoted separately, so you can use your own or ask us to add them.' },
    { q: 'What is included in an Uzbekistan package?', a: 'Each package lists exactly what it covers: hotels with breakfast, airport and inter-city transfers, the sightseeing in the itinerary and, where marked, meals, visa assistance or a tour manager. Flights, personal expenses and tips are not included unless stated.' },
    { q: 'Can I change the hotels or add nights?', a: 'Yes. Every package can be customised: change hotel category, add or remove nights, switch to private transfers, or add places like Khiva’s walled old town or a day trip from Samarkand to Shakhrisabz.' },
  ],
  importantInfo: importantInfo('Navruz, May, September'),
  seasonalBanners: [],
  styles: ['adventure', 'luxury', 'family', 'group', 'customisable', 'festival'],
  buildYourOwnImage: 'mosaic-2',
  callbackImage: 'hero',
  accent: {
    color: '#1B6A8F',
    onDark: '#5FD0D3',
    motif: { name: 'eight-point tile star (girih line)', svg: MOTIF, size: 28 },
  },
  // "Lighter sandstone + yellow": the warm brick of the Registan walls in the cover photo (public/uzbekistand.jpg) with
  // the AsiaTripKart logo yellow (#FEB112, read from public/brand/asiatripkart-horizontal.png): the standard page
  // recoloured (theme.layout 'standard': same sections, same order, same sizes), the cover's block and the facts strip
  // included. A theme also turns the heading motif off (theme.ts), so the girih line above no longer shows. Contrast
  // (WCAG 2.1): white on #A0692F 4.61:1, on #7C4F20 7.01:1; #A0692F on white 4.61:1, on the page #FFFDFA 4.54:1;
  // #2A1D06 on the yellow 9.02:1. The yellow is 2.53:1 as text on #A0692F and 3.84:1 on #7C4F20, so text on the
  // coloured blocks (highlight words, small labels, ticks) uses the pale yellow #FFE6A3 (5.71:1 on #7C4F20,
  // theme.highlight), as does the phones' title (low.accentSm); the yellow itself is never text. Text #2A2014 15.73:1,
  // muted #6A5E4E 6.22:1.
  theme: {
    primary: '#A0692F', primaryDark: '#7C4F20', accent: '#FEB112', accentInk: '#2A1D06', tint: '#F8F2EA', tintLine: '#EADBC6', onPrimary: '#FFFFFF',
    pageBg: '#FFFDFA', ink: '#2A2014', muted: '#6A5E4E', line: '#F0E7DA', layout: 'standard', cover: true,
    // The facts strip's labels and icons in the primary and its border in the tint line; the short line before eyebrows
    // in the primary; the no-results box in the tint line.
    factsInPrimary: true,
    kickerLinePrimary: true,
    emptyInTintLine: true,
    // Highlight words, small labels and ticks on the coloured blocks in the pale yellow.
    highlight: '#FFE6A3',
    // Small text in the primary (labels, the duration pill, links, the section bar, the quote form's step tab) in the
    // darker sandstone, and the body text and ticks on the coloured blocks in solid white, so they reach 4.5:1 (the
    // primary is 4.14:1 on the tint; 75-80% white on the blocks' lighter end is under 4.5:1).
    textPrimary: '#7C4F20',
    // Headings (section and block headings, the phones' title) in the site's Poppins, 600, upright, letter-spacing 0,
    // about 8% smaller (Bali's rules); the cover word stays Anton.
    headingFont: 'poppins',
  },
  seo: {
    title: 'Uzbekistan Tour Packages 2026–27: Samarkand, Bukhara, Tashkent & More',
    description: 'Plan an Uzbekistan trip from India: Samarkand’s Registan, Bukhara’s Kalyan Minaret and Tashkent’s old city, in Silk Road packages our specialists customise.',
    ogTitle: 'Uzbekistan tours & trips 2026–27',
    ogDescription: 'Samarkand, Bukhara and Tashkent on the Silk Road, planned by Uzbekistan specialists and fully customisable.',
  },
  analytics: { page: 'uzbekistan', callbackKey: 'atk:uzbekistan-callback' },
};
