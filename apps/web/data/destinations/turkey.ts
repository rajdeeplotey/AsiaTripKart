// Turkey. Packages, counts and prices come from the catalogue (lib/content.ts); nothing here is a
// price or a count (the catalogue has no Turkey trips yet: the page shows the "new trips" card). Facts and their sources (research notes, 2026-11-18):
// - bestTime:
//   https://www.goturkiye.com/ via search snippet (Go Türkiye, official tourism portal: “The fall months are an ideal time to visit Türkiye. The Mediterranean is still warm enough to swim in even in November…”; “Spring may be the most memorable season…”) — page https://fourseasons.goturkiye.com
//   https://www.lonelyplanet.com/articles/best-time-to-visit-turkey (title: ‘The best time to visit Türkiye’; page returned 403, read via search results only)
//   Climate tables below (Istanbul, Nevşehir, Antalya) for the month-level calls.
// - currency:
//   https://en.wikipedia.org/wiki/Turkish_lira (symbol ₺, also ‘TL’; ISO TRY; Central Bank of the Republic of Turkey)
// - bestTimeByMonth:
//   https://en.wikipedia.org/wiki/Istanbul (climate table, Kireçburnu station, 1991–2020 normals, Turkish State Meteorological Service/MGM): temp column = Istanbul mean daily maximum, rounded (Jan 8.8, Feb 9.4, Mar 12.0, Apr 16.1, May 21.0, Jun 25.7, Jul 28.0, Aug 28.2, Sep 24.6, Oct 19.9, Nov 15.0, Dec 10.7). Precipitation: Dec 124.8 mm (wettest), Nov 100.5, Oct 98.3, Jan 96.1; Jul 36.3 (driest).
//   https://en.wikipedia.org/wiki/Nev%C5%9Fehir (climate table, 1991–2020, Turkish State Meteorological Service): Cappadocia mean daily minimum below 0 °C Dec–Feb (Jan −3.5); snowy days Jan 8.9, Feb 5.7, Mar 6.8, Dec 5.3 (Meteomanz 2013–2023).
//   https://en.wikipedia.org/wiki/Antalya (climate table, 1991–2020, Turkish State Meteorological Service): mean daily max Jul 34.9, Aug 34.9 °C; precipitation Jul 4.0, Aug 5.0 mm; mean sea temperature Jun 25.1, Aug 28.8, Sep 27.4 °C.
//   https://www.timeanddate.com/holidays/turkey/2027 (Ramadan start 8 Feb 2027 tentative; Ramadan Feast 10–12 Mar 2027 tentative; Sacrifice Feast 16–19 May 2027 tentative; Republic Day 29 Oct)
//   https://www.dailysabah.com/turkiye/istanbul/istanbul-welcomes-spring-as-tulips-bloom-across-historic-parks (Tulip Festival in April)
// - bestTimeTips:
//   https://en.wikipedia.org/wiki/Istanbul (climate table, as above)
//   https://en.wikipedia.org/wiki/Nev%C5%9Fehir (climate table, as above)
//   https://en.wikipedia.org/wiki/Antalya (climate table and sea temperatures, as above)
//   https://hurriyetdailynews.com/hot-air-balloon-rides-suspended-in-cappadocia-due-to-winds-127414 (Hürriyet Daily News, 16 Feb 2018: rides suspended for winds; “The rides can only take off after the Civil Aviation Directorate gives a go, having checked for appropriate weather conditions.”)
// - faq:
//   Best-time answer: the climate tables and Go Türkiye source above; balloon cancellations: Hürriyet Daily News link above.
//   Visa answer deliberately states no rule (Thailand pattern, ‘trips marked “Visa”’ as for no-package destinations). Cost answer is the owner’s wording, no numbers; no {minPrice} because there is no Turkey package.
// - mapCities:
//   https://en.wikipedia.org/wiki/Istanbul (infobox 41°00′49″N 28°57′18″E = 41.0136, 28.9550; historic peninsula)
//   https://en.wikipedia.org/wiki/G%C3%B6reme (Cappadocia pin = Göreme, 38.64306, 34.82889)
//   https://en.wikipedia.org/wiki/Pamukkale (37.92389, 29.12333)
//   https://en.wikipedia.org/wiki/Ephesus (37.94111, 27.34194)
//   https://en.wikipedia.org/wiki/Antalya (36.88694, 30.70333)
//   https://en.wikipedia.org/wiki/Bodrum (37.033, 27.433)
// - places:
//   https://en.wikipedia.org/wiki/Historic_Areas_of_Istanbul and https://whc.unesco.org/en/list/356 (Historic Areas of Istanbul, UNESCO 1985: Hagia Sophia, Sultan Ahmed (Blue) Mosque, Süleymaniye Mosque, Topkapı Palace)
//   https://en.wikipedia.org/wiki/Istanbul (largest city, transcontinental on the Bosphorus)
//   https://en.wikipedia.org/wiki/G%C3%B6reme (Göreme National Park on the UNESCO list in 1985; fairy chimneys; rock-cut churches, most painted churches in Cappadocia; Göreme Open-Air Museum; known for hot-air balloon rides)
//   https://en.wikipedia.org/wiki/Pamukkale (travertine from hot-spring calcium carbonate; Hierapolis-Pamukkale UNESCO 1988; Cleopatra’s Pool; Denizli about 20 km away)
//   https://en.wikipedia.org/wiki/Ephesus (UNESCO 2015; Library of Celsus built c. 125 AD for Tiberius Julius Celsus Polemaeanus; Great Theatre)
//   https://en.wikipedia.org/wiki/Sel%C3%A7uk (Selçuk 2 km northeast of Ephesus)
//   https://en.wikipedia.org/wiki/Antalya (“Historical architecture is concentrated in the walled city, Kaleiçi”; Hadrian’s Gate built in the 2nd century; beaches including Konyaaltı and Lara; part of the Turkish Riviera)
//   https://en.wikipedia.org/wiki/Bodrum (Castle of St Peter, built by the Knights Hospitaller in the 15th century, houses the Bodrum Museum of Underwater Archaeology; Mausoleum at Halicarnassus ruins; castle partly open while under renovation since 2017)
// - festivals:
//   https://www.dailysabah.com/turkiye/istanbul/istanbul-welcomes-spring-as-tulips-bloom-across-historic-parks (Tulip Festival, April; Emirgan Grove and other parks)
//   https://istanbul.com/tr/blog/seasonal-picks/istanbul-tulip-festival-2026-emirgan-park-guide (via search: runs through April; blooms usually peak early to mid-April; millions of tulips in Emirgan)
//   https://www.timeanddate.com/holidays/turkey/2027 (Ramadan Feast 10–12 Mar 2027, tentative)
//   https://goturkiye.com/culturaljourneys/seb-i-arus (Go Türkiye: ceremonies in the weeks around 17 December, the anniversary of Mevlana’s death, usually in Konya; prayers, poetry, the Sama whirling)
// - discover:
//   https://en.wikipedia.org/wiki/Istanbul
//   https://en.wikipedia.org/wiki/Historic_Areas_of_Istanbul
//   https://en.wikipedia.org/wiki/G%C3%B6reme
//   https://en.wikipedia.org/wiki/Pamukkale
//   https://en.wikipedia.org/wiki/Ephesus
//   https://www.dailysabah.com/turkiye/istanbul/istanbul-welcomes-spring-as-tulips-bloom-across-historic-parks
//   https://goturkiye.com/culturaljourneys/seb-i-arus
// - accent:
//   Contrast computed locally with the WCAG 2.1 relative-luminance formula.
// Accent: The deep cobalt blue of 16th-century Iznik tiles, as on the walls of Istanbul’s Ottoman mosques, paired with the turquoise used in the same tiles for text over dark photos (no flag colours or emblems). Contrast: #1B5A9E on #FBF8F3 = 6.60:1; #7FD3D6 on #052943 = 8.68:1 (WCAG 2.1 relative-luminance formula). Tulip red alternative checked: #B5262E on #FBF8F3 = 6.04:1.
// Photos: scripts/destination-photos/turkey.json (credits in public/images/destinations/turkey/CREDITS.md).
import { BUSINESS, importantInfo, whyBook } from './shared';
import type { DestinationConfig } from './types';

// Iznik tulip line: The tulip (lale) is the signature flower of Ottoman Iznik tile and textile design. Drawn as a single stroke: a short straight stem with one long, curving leaf t
const MOTIF = `<svg xmlns="http://www.w3.org/2000/svg" width="36" height="24" viewBox="0 0 36 24" fill="none" stroke="#1B5A9E" stroke-opacity=".18" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"><path d="M18 23V12"/><path d="M18 12c-4 0-6-4-5-9 2 2 4 3 5 5 1-2 3-3 5-5 1 5-1 9-5 9z"/><path d="M18 19c-3-1-6-3-7-6M18 17c3-1 6-3 7-6"/></svg>`;

export const turkey: DestinationConfig = {
  slug: 'turkey',
  name: 'Turkey',
  region: 'West Asia',
  heading: { accentWords: 'tours & trips', year: '2026–27' },
  heroIntro: 'Sunrise balloon flights over Cappadocia, Istanbul’s Ottoman mosques and the Bosphorus, Pamukkale’s white terraces and the ruins of Ephesus, planned by Turkey specialists and fully customisable.',
  searchWords: ['Istanbul', 'Cappadocia', 'Honeymoon', 'Family', 'Istanbul + Cappadocia'],
  askExample: 'e.g. Can we add a balloon morning in Cappadocia and travel in early May?',
  hero: { image: 'hero', mobileImage: 'hero-mobile' },
  bestTime: 'Apr – May, Sep – Oct',
  currency: 'Turkish Lira (₺)',
  ...BUSINESS,
  places: {
    Istanbul: { blurb: 'Turkey’s largest city, on both banks of the Bosphorus: Hagia Sophia, the Blue Mosque, the Süleymaniye Mosque and Topkapı Palace in the UNESCO-listed historic peninsula.', image: 'mosaic-1' },
    Cappadocia: { blurb: 'Göreme’s valleys of fairy chimneys and painted rock-cut churches, a UNESCO World Heritage Site since 1985, with sunrise balloon flights when the weather allows.', image: 'hero' },
    Pamukkale: { blurb: 'White travertine terraces left by hot springs, with the ruins of Roman Hierapolis and the thermal Cleopatra’s Pool on top, about 20 km from Denizli.', image: 'mosaic-2' },
    Ephesus: { blurb: 'A UNESCO-listed Greek and Roman city 2 km from Selçuk, with the Library of Celsus (built around AD 125) and the Great Theatre.', image: 'mosaic-3' },
    Antalya: { blurb: 'The main city of Turkey’s Mediterranean coast, with the walled old town of Kaleiçi, Hadrian’s Gate and long beaches either side of the centre.' },
    Bodrum: { blurb: 'An Aegean resort town whose 15th-century Castle of St Peter houses the Museum of Underwater Archaeology, near the remains of the Mausoleum at Halicarnassus.' },
  },
  mapCities: ['Istanbul', 'Cappadocia', 'Pamukkale', 'Ephesus', 'Antalya', 'Bodrum'],
  discover: {
    intro: [
      'Turkey, officially Türkiye, spans Europe and Asia, and Istanbul sits on both sides of the Bosphorus. Between the two continents lie Ottoman mosques and bazaars, the rock valleys of Cappadocia, Greek and Roman cities along the Aegean and the beaches of the Mediterranean coast.',
      'Most first trips start in Istanbul, with Hagia Sophia, the Blue Mosque and the Süleymaniye Mosque in the UNESCO-listed historic peninsula, and a cruise on the Bosphorus. A short flight brings you to Cappadocia for fairy chimneys, the painted rock-cut churches of the Göreme Open-Air Museum and, weather permitting, a sunrise balloon flight. Pamukkale’s white travertine terraces and the Library of Celsus at Ephesus are easy additions.',
      'Every AsiaTripKart Turkey trip is built by our specialists and can be changed: add beach nights in Antalya or Bodrum, choose a cave hotel in Cappadocia, switch to private transfers, or time your visit for Istanbul’s Tulip Festival in April or the Şeb-i Arus whirling ceremonies in Konya in December.',
    ],
    mosaic: [
      { image: 'mosaic-1', label: 'Süleymaniye Mosque, Istanbul' },
      { image: 'mosaic-2', label: 'Pamukkale' },
      { image: 'mosaic-3', label: 'Library of Celsus, Ephesus' },
    ],
  },
  bestTimeByMonth: [
    { month: 'Jan', level: 'rainy', temp: '9°', note: 'Wet; snow in Cappadocia' },
    { month: 'Feb', level: 'rainy', temp: '9°', note: 'Cold; Ramadan from ~8 Feb' },
    { month: 'Mar', level: 'good', temp: '12°', note: 'Ramazan Bayramı 10–12 Mar' },
    { month: 'Apr', level: 'peak', temp: '16°', note: 'Tulip Festival in Istanbul' },
    { month: 'May', level: 'peak', temp: '21°', note: 'Warm; Kurban Bayramı 16 May' },
    { month: 'Jun', level: 'good', temp: '26°', note: 'Summer starts; sea ~25°' },
    { month: 'Jul', level: 'hot', temp: '28°', note: 'Antalya highs near 35°' },
    { month: 'Aug', level: 'hot', temp: '28°', note: 'Hot, dry coast; sea ~29°' },
    { month: 'Sep', level: 'peak', temp: '25°', note: 'Warm days, warm sea' },
    { month: 'Oct', level: 'peak', temp: '20°', note: 'Mild; Republic Day 29 Oct' },
    { month: 'Nov', level: 'good', temp: '15°', note: 'Cooler; rain returns' },
    { month: 'Dec', level: 'rainy', temp: '11°', note: 'Wettest month in Istanbul' },
  ],
  bestTimeTips: [
    { title: 'Apr – May, Sep – Oct: best seasons', body: 'Mild days in Istanbul (highs of about 16–25 °C) and Cappadocia, with the coast warm enough to swim from late spring into autumn. April brings Istanbul’s Tulip Festival.' },
    { title: 'Jun – Aug: hot on the coast', body: 'Highs reach about 35 °C in Antalya in July and August, with almost no rain, while Istanbul stays near 28 °C. Plan Ephesus and Pamukkale for early morning or late afternoon.' },
    { title: 'Nov – Mar: cool and wet', body: 'Istanbul gets most of its rain from October to January, and Cappadocia’s nights drop below freezing, with snow on some days. Balloon flights run all year but only when the civil aviation authority clears the weather, so allow a spare morning.' },
  ],
  whyBook: whyBook('Turkey’s cities, coasts and seasons'),
  faq: [
    { q: 'Do Indian passport holders need a visa for Turkey?', a: 'Turkey’s entry rules for Indian travellers change from time to time, so we don’t publish a fixed rule here. Our visa desk confirms the current requirement for your dates when you enquire, and trips marked “Visa” include the paperwork.' },
    { q: 'What is the best time to visit Turkey?', a: 'April to May and September to October are the best times for an Istanbul, Cappadocia and Aegean trip: mild days and comfortable sightseeing. June to August is hot on the coast (around 35°C in Antalya), and November to March is cool and wet in Istanbul and cold, sometimes snowy, in Cappadocia. Balloon flights run all year but are cancelled when the wind is too strong.' },
    { q: 'How much does a Turkey trip cost from India?', a: 'Every Turkey trip is planned to your dates and budget: tell us what you want and we’ll send a free quote with hotels, transfers and sightseeing priced.' },
    { q: 'What is included in a Turkey package?', a: 'Each quote lists exactly what it covers: hotels with breakfast, airport and inter-city transfers, the sightseeing you choose (such as a Bosphorus cruise, a Cappadocia balloon flight or Ephesus) and, where marked, meals, visa assistance or a tour manager. Flights, personal expenses and tips are not included unless stated.' },
    { q: 'Can I change the hotels or add nights?', a: 'Yes. Every Turkey trip is built to order: choose your hotel category (including cave hotels in Cappadocia), add or remove nights, switch to private transfers or add places like Pamukkale, Ephesus, Antalya or Bodrum.' },
  ],
  importantInfo: importantInfo('Easter, the summer holidays, Christmas, New Year'),
  seasonalBanners: [],
  styles: ['family', 'honeymoon', 'luxury', 'adventure', 'customisable', 'festival'],
  buildYourOwnImage: 'mosaic-2',
  callbackImage: 'mosaic-1',
  accent: {
    color: '#1B5A9E',
    onDark: '#7FD3D6',
    motif: { name: 'Iznik tulip line', svg: MOTIF, size: 24 },
    heroShade: 0.3,
  },
  // "Bosphorus petrol + gold": the deep blue-green of the sky in the cover photo (public/turkey.jpg, Hagia Sophia) with
  // the gold of the dome finials: the standard page recoloured (theme.layout 'standard': same sections, same order,
  // same sizes), the cover and facts strip included. It takes over from the Iznik-blue accent above (the theme
  // redefines --dest-accent and turns the heading motif off, theme.ts). Contrast (WCAG 2.1): white on #12506B 8.80:1,
  // on #0B3649 12.82:1; #12506B on the page #FBFDFE 8.63:1, on the tint 7.90:1; gold on #12506B 6.52:1, on #0B3649
  // 9.49:1; #2A1E08 on the gold 12.07:1. Gold is never text on the pale page. Text #13252D 15.47:1, muted #56686F 5.71:1.
  theme: {
    primary: '#12506B', primaryDark: '#0B3649', accent: '#FFD98A', accentInk: '#2A1E08', tint: '#ECF4F7', tintLine: '#CADFE7', onPrimary: '#FFFFFF',
    pageBg: '#FBFDFE', ink: '#13252D', muted: '#56686F', line: '#DEE9ED', layout: 'standard', cover: true,
    // The facts strip's labels in the primary and its border in the tint line; the "new trips" box's dashed border in
    // the tint line; the short line before eyebrows in the primary.
    factsInPrimary: true,
    emptyInTintLine: true,
    kickerLinePrimary: true,
    // Headings (section and block headings, the phone title) and the cover word in El Messiri.
    headingFont: 'el-messiri',
  },
  seo: {
    title: 'Turkey Tour Packages 2026–27: Istanbul, Cappadocia, Pamukkale & More',
    description: 'Plan a Turkey trip from India: Istanbul’s mosques and Bosphorus, sunrise balloons over Cappadocia and Pamukkale’s white terraces, customised by our specialists.',
    ogTitle: 'Turkey tours & trips 2026–27',
    ogDescription: 'Istanbul, Cappadocia, Pamukkale and Ephesus, planned by Turkey specialists and fully customisable.',
  },
  analytics: { page: 'turkey', callbackKey: 'atk:turkey-callback' },
};
