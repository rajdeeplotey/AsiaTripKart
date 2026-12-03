// Maldives. Packages, counts and prices come from the catalogue (lib/content.ts, country "Maldives"); nothing here is a
// price or a count. Facts and their sources (research notes, 2026-11-18):
// - bestTime:
//   https://visitmaldives.com/index.php/en/experience/for-pluviophiles-and-the-love-of-petrichor (Visit Maldives, official tourism board: dry north-east monsoon December to April, wet south-west monsoon May to November; showers are short). Note: the board’s Travel Information page (https://visitmaldives.com/en/maldives/travel-information) gives the NE monsoon as November to April; we chose Dec – Apr because Malé’s November rainfall (235.6 mm) is among the highest of the year. visitmaldives.com blocks scripted fetching (HTTP 403); content read via search-engine snippets.
//   https://en.wikipedia.org/wiki/Mal%C3%A9 (Velana International Airport climate table, 1991–2020: lowest rainfall Jan 86.8, Feb 37.9, Mar 48.6, Apr 127.2 mm)
// - currency:
//   https://en.wikipedia.org/wiki/Maldivian_rufiyaa (Maldivian rufiyaa, ISO 4217 MVR, abbreviation Rf; issued by the Maldives Monetary Authority; 100 laari = 1 rufiyaa. A Thaana-letter sign was introduced in 2022 but may not render in web fonts, so the ISO code is shown in brackets.)
//   https://visitmaldives.com/en/maldives/travel-information (Visit Maldives: local currency is the Maldivian Rufiyaa (MVR); US dollars and euros are accepted in most places; card machines and ATMs on most islands and resorts — the board does not say to display dollars, so the rufiyaa is shown)
// - bestTimeByMonth:
//   https://en.wikipedia.org/wiki/Mal%C3%A9 (climate table, Velana International Airport, Hulhulé, 1991–2020 normals, sourced to WMO/NOAA): temp column = mean daily maximum rounded half-up (Jan 30.6, Feb 31.0, Mar 31.6, Apr 31.9, May 31.5, Jun 31.1, Jul 30.8, Aug 30.7, Sep 30.5, Oct 30.5, Nov 30.4, Dec 30.4 °C). Rainfall mm: Jan 86.8, Feb 37.9 (driest), Mar 48.6, Apr 127.2, May 238.2, Jun 146.1, Jul 198.1, Aug 193.2, Sep 213.7, Oct 245.4 (wettest), Nov 235.6, Dec 212.2. Sunshine hours: Mar 287.9 (sunniest).
//   https://visitmaldives.com/index.php/en/experience/for-pluviophiles-and-the-love-of-petrichor (monsoon seasons)
//   https://visitmaldives.com/en/places/baa-atoll-biosphere-reserve and https://visitmaldives.com/en/experience/encounters-with-the-majestic-manta-rays-101 (Hanifaru Bay best between June and early October)
//   https://visitmaldives.com/en/places/whale-sharks-south-ari-atoll (whale sharks year-round; highest numbers August to November)
//   https://visitmaldives.com/en/places/surfing-in-maldives (surf best March–May and September–November)
// - bestTimeTips:
//   https://visitmaldives.com/index.php/en/experience/for-pluviophiles-and-the-love-of-petrichor (dry NE monsoon Dec–Apr; wet SW monsoon May–Nov; rain does not last long)
//   https://en.wikipedia.org/wiki/Mal%C3%A9 (driest Feb–Mar; highs 30.4–31.9 °C all year)
//   https://visitmaldives.com/en/maldives/travel-information (average high 31.5 °C, low 26.4 °C)
//   https://visitmaldives.com/en/places/baa-atoll-biosphere-reserve (Hanifaru, June to early October)
//   https://visitmaldives.com/en/places/whale-sharks-south-ari-atoll (whale sharks peak Aug–Nov)
//   ‘Most popular time, book ahead over Christmas and New Year’ is general booking advice (same pattern as the Thailand copy), not a sourced statistic.
// - faq:
//   Best-time answer: same sources as bestTime and bestTimeTips.
//   Visa answer deliberately states no rule (Thailand pattern). Cost answer uses {minPrice} only. Included/customise answers describe what a package lists ‘as listed / where marked’ and make no fixed claims.
//   https://visitmaldives.com/en/resorts/sun-siyam-olhuveli, COMO Cocoa Island and Anantara Dhigu listings on visitmaldives.com (South Malé Atoll resorts 30–45 minutes by speedboat from Velana airport)
// - mapCities:
//   https://de.wikipedia.org/wiki/S%C3%BCd-Mal%C3%A9-Atoll (South Malé Atoll 3°57′N 73°25′E = 3.95, 73.4167; a point inside the atoll)
//   https://en.wikipedia.org/wiki/Mal%C3%A9 (Malé 4°10′31″N 73°30′32″E = 4.1753, 73.5089)
//   https://de.wikipedia.org/wiki/Nord-Mal%C3%A9-Atoll (North Malé Atoll 4°25′N 73°30′E = 4.4167, 73.5; same point as Kaafu Atoll on https://en.wikipedia.org/wiki/Mal%C3%A9_Atoll)
//   https://en.wikipedia.org/wiki/Ari_Atoll (3°51′51″N 72°50′02″E = 3.8643, 72.8339)
//   https://en.wikipedia.org/wiki/Baa_Atoll (atoll centre 5°08′N 72°57′E = 5.1333, 72.95). Hanifaru Bay itself is on the atoll’s eastern side, about 5.1667, 73.15 per https://www.internationalparks.org/maldives/Hanifaru (a second source, yachtway.com, gives 5.29, 73.13, so the bay’s exact point is uncertain — the pin uses the atoll centre and is labelled ‘Baa Atoll’).
// - places:
//   https://de.wikipedia.org/wiki/S%C3%BCd-Mal%C3%A9-Atoll (about 30 islands, mostly resort islands; inhabited Gulhi, Guraidhoo, Maafushi; separated from North Malé by the Vaadhoo channel)
//   https://en.wikipedia.org/wiki/Mal%C3%A9_Atoll (Vaadhoo Kandu separates North and South Malé; Maafushi and Guraidhoo in South Malé; Kurumba described as the first resort island)
//   Visit Maldives resort listings (Sun Siyam Olhuveli, Holiday Inn Kandooma 45 min; COMO Cocoa Island 40 min; Anantara Dhigu 30 min by speedboat from Velana)
//   https://en.wikipedia.org/wiki/Mal%C3%A9 (Velana airport on Hulhulé; Sinamalé Bridge opened 2018)
//   https://en.wikipedia.org/wiki/Mal%C3%A9_Friday_Mosque (Hukuru Miskiy, built 1656–1658 of Porites coral stone; UNESCO tentative list 2008)
//   https://en.wikipedia.org/wiki/Maldives (first resort, Kurumba, first guests 3 October 1972)
//   https://visitmaldives.com/en/places/surfing-in-maldives (North Malé is where Maldives surfing was first discovered and the most popular and accessible surf atoll)
//   https://en.wikipedia.org/wiki/Ari_Atoll (about a 30-minute seaplane flight from Malé)
//   https://visitmaldives.com/en/places/whale-sharks-south-ari-atoll and https://pmc.ncbi.nlm.nih.gov/articles/PMC7806644/ (South Ari Marine Protected Area, designated 2009; year-round whale-shark residency, one of few such places globally)
//   https://en.wikipedia.org/wiki/Baa_Atoll (UNESCO Biosphere Reserve, June 2011; large manta gatherings at Hanifaru Bay)
//   https://visitmaldives.com/en/places/baa-atoll-biosphere-reserve (Hanifaru: protected, limited daily visitors, diving banned, snorkelling only; best June to early October)
// - festivals:
//   https://www.timeanddate.com/holidays/maldives/2027 (2027: Ramadan start 8 Feb; Eid-ul-Fithr 10 Mar (+11–12 Mar holidays); Hajj Day 16 May; Eid-ul Al’haa 17 May, bank/government holidays 18–20 May; Independence Day 26 Jul (+27 Jul). Eid dates tentative, depend on moon sighting.)
//   https://en.wikipedia.org/wiki/Maldives (independence from the UK declared 26 July 1965)
//   https://visitmaldives.com/en/news/ja-manafaru-celebrates-maldives-independence-day-with-cultural-week and https://visitmaldives.com/en/news/embracing-heritage-and-harmony-maldives-independence-day-celebrations-at-marriott-bonvoys-portfolio-of-resorts (resort Independence Day celebrations: flag-raising, Bodu Beru, Maldivian food and crafts)
// - discover:
//   https://en.wikipedia.org/wiki/Maldives (26 atolls, 1,192 coral islands, south-west of India and Sri Lanka)
//   https://en.wikipedia.org/wiki/Mal%C3%A9 (Velana International Airport next to Malé)
//   Visit Maldives resort listings (South Malé Atoll 30–45 min by speedboat)
//   https://en.wikipedia.org/wiki/Ari_Atoll (seaplane from Malé)
//   https://visitmaldives.com/en/places/whale-sharks-south-ari-atoll, https://visitmaldives.com/en/places/baa-atoll-biosphere-reserve (whale sharks in Ari; mantas in Baa, June to early October)
//   https://www.timeanddate.com/holidays/maldives/2027 (Independence Day 26 July)
// - accent:
//   Contrast computed locally with the WCAG 2.1 relative-luminance formula.
// Accent: The turquoise of a Maldivian lagoon over white sand, darkened to a deep teal so it works as text on cream; the light tint is the shallow-lagoon colour seen from the air. Contrast: #00777C on #FBF8F3 = 5.04:1; #5FD6D0 on #052943 = 8.55:1 (WCAG 2.1 relative-luminance formula).
// Photos: scripts/destination-photos/maldives.json (credits in public/images/destinations/maldives/CREDITS.md).
import { BUSINESS, importantInfo, whyBook } from './shared';
import type { DestinationConfig } from './types';

// wave lines: Gentle lagoon ripples, the pattern you see on the water of every Maldives lagoon. Drawn as two parallel, softly curving sine-wave lines (the lower one shifted h
const MOTIF = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="16" viewBox="0 0 64 16" fill="none" stroke="#00777C" stroke-opacity=".18" stroke-width="1.1" stroke-linecap="round"><path d="M0 6c8 0 8-4 16-4s8 4 16 4 8-4 16-4 8 4 16 4"/><path d="M0 12c8 0 8-4 16-4s8 4 16 4 8-4 16-4 8 4 16 4"/></svg>`;

export const maldives: DestinationConfig = {
  slug: 'maldives',
  name: 'Maldives',
  catalogCountry: 'Maldives',
  region: 'South Asia',
  heading: { accentWords: 'tours & trips', year: '2026–27' },
  heroIntro: 'Overwater villas in South Malé Atoll, sandbank picnics on turquoise lagoons, house-reef snorkelling and manta season in Baa Atoll, planned by Maldives specialists and fully customisable.',
  // The cover's own short line (owner's text); heroIntro above stays for the meta description and listings.
  heroLine: 'Overwater villas, sandbank picnics and reef snorkelling, planned by Maldives specialists.',
  packagePhotos: { 'maldives-water-villa-retreat': ['mosaic-1', 'mosaic-2', 'mosaic-3'] },
  searchWords: ['South Malé Atoll', 'Honeymoon', 'Water villas', 'Luxury', 'Baa Atoll'],
  askExample: 'e.g. Can we split our stay between a beach villa and a water villa in February?',
  hero: { image: 'hero', mobileImage: 'hero-mobile' },
  bestTime: 'Dec – Apr',
  currency: 'Maldivian Rufiyaa (MVR)',
  ...BUSINESS,
  places: {
    'South Malé Atoll': { blurb: 'The atoll just south of Malé, across the Vaadhoo Channel: around 30 islands, most of them private resorts 30–45 minutes from the airport by speedboat, plus local islands such as Maafushi and Guraidhoo.', image: 'mosaic-1' },
    'Malé': { blurb: 'The compact island capital beside Velana International Airport, linked to it by bridge, home to the coral-stone Old Friday Mosque, built in 1656–58.' },
    'North Malé Atoll': { blurb: 'The atoll around Malé and the airport, with short speedboat transfers, the country’s first resort (opened in 1972) and its best-known surf breaks.' },
    'Ari Atoll': { blurb: 'A long atoll west of Malé, about 30 minutes by seaplane; its southern marine protected area is one of the few places where whale sharks are seen all year.' },
    'Baa Atoll': { blurb: 'A UNESCO Biosphere Reserve since 2011, where manta rays gather to feed in Hanifaru Bay from about June to early October; snorkelling only, with limited daily visitors.' },
  },
  mapCities: ['South Malé Atoll', 'Malé', 'North Malé Atoll', 'Ari Atoll', 'Baa Atoll'],
  discover: {
    intro: [
      'The Maldives is a chain of 26 coral atolls and 1,192 low islands in the Indian Ocean, south-west of India and Sri Lanka. Life here is shaped by the sea: white-sand islands, shallow turquoise lagoons and coral reefs a few steps from your villa.',
      'Most trips fly into Velana International Airport, beside the capital Malé, and stay on a resort island nearby: South Malé Atoll’s resorts are 30–45 minutes away by speedboat, so little of your holiday goes on transfers. Days are for snorkelling the house reef or a sandbank picnic, while seaplanes reach atolls further out, such as Ari for whale sharks and Baa for manta rays.',
      'Every AsiaTripKart package is built by our Maldives specialists and can be changed: switch resort or villa type, add a night, change the meal plan, or time your trip for the manta season in Baa Atoll (June to early October) or for Independence Day on 26 July.',
    ],
    mosaic: [
      { image: 'mosaic-1', label: 'South Malé Atoll' },
      { image: 'mosaic-2', label: 'Sandbank picnics' },
      { image: 'mosaic-3', label: 'Reef snorkelling' },
    ],
  },
  bestTimeByMonth: [
    { month: 'Jan', level: 'peak', temp: '31°', note: 'Dry, sunny NE monsoon' },
    { month: 'Feb', level: 'peak', temp: '31°', note: 'Driest month of the year' },
    { month: 'Mar', level: 'peak', temp: '32°', note: 'Sunniest month; very dry' },
    { month: 'Apr', level: 'good', temp: '32°', note: 'Hottest; showers return' },
    { month: 'May', level: 'rainy', temp: '32°', note: 'SW monsoon: rain and wind' },
    { month: 'Jun', level: 'rainy', temp: '31°', note: 'Manta season starts in Baa' },
    { month: 'Jul', level: 'rainy', temp: '31°', note: 'Showers; mantas in Baa' },
    { month: 'Aug', level: 'rainy', temp: '31°', note: 'Whale-shark peak, South Ari' },
    { month: 'Sep', level: 'rainy', temp: '31°', note: 'Showery; good surf season' },
    { month: 'Oct', level: 'rainy', temp: '31°', note: 'Wettest month in Malé' },
    { month: 'Nov', level: 'rainy', temp: '30°', note: 'Monsoon turns; still wet' },
    { month: 'Dec', level: 'peak', temp: '30°', note: 'Festive peak: book early' },
  ],
  bestTimeTips: [
    { title: 'Dec – Apr: dry season', body: 'The north-east monsoon brings the most sunshine and the least rain; February and March are the driest months. It is also the most popular time to visit, so book villas well ahead, especially over Christmas and New Year.' },
    { title: 'May – Nov: south-west monsoon', body: 'Expect more cloud, wind and rain, usually in short showers rather than all-day downpours. Temperatures barely change, staying around 30–32 °C all year.' },
    { title: 'Jun – Nov: big marine life', body: 'Manta rays gather in Hanifaru Bay, Baa Atoll, from about June to early October, and whale-shark sightings in South Ari Atoll peak from August to November.' },
  ],
  whyBook: whyBook('the Maldives’ atolls, islands and seasons'),
  faq: [
    { q: 'Do Indian passport holders need a visa for the Maldives?', a: 'The Maldives’ entry rules for Indian travellers change from time to time, so we don’t publish a fixed rule here. Our visa desk confirms the current requirement for your dates when you enquire, and packages marked “Visa” include the paperwork.' },
    { q: 'What is the best time to visit the Maldives?', a: 'December to April is the dry season, with the most sunshine; February and March are the driest months. May to November brings the south-west monsoon, with more wind and rain, usually in short showers, and it is the season for manta rays in Baa Atoll. Temperatures stay around 30–32 °C all year.' },
    { q: 'How much does a Maldives trip cost from India?', a: 'Our Maldives packages start from {minPrice} per person on twin sharing for the resort stay and transfers. Flights are optional and quoted separately, so you can use your own or ask us to add them.' },
    { q: 'What is included in a Maldives package?', a: 'Each package lists exactly what it covers: your resort and villa type with the meal plan shown, return airport transfers by speedboat or seaplane as listed and, where marked, excursions such as snorkelling trips or a sandbank picnic. Flights, personal expenses and tips are not included unless stated.' },
    { q: 'Can I change the resort or add nights?', a: 'Yes. Every package can be customised: change the resort or villa type, add or remove nights, upgrade the meal plan, or add experiences like a sandbank picnic, a snorkelling trip or a seaplane hop to Baa or Ari Atoll.' },
  ],
  importantInfo: importantInfo('Christmas, New Year, Easter'),
  seasonalBanners: [],
  styles: ['honeymoon', 'luxury', 'family', 'customisable', 'wellness'],
  buildYourOwnImage: 'mosaic-2',
  callbackImage: 'hero',
  accent: {
    color: '#00777C',
    onDark: '#5FD6D0',
    motif: { name: 'wave lines', svg: MOTIF, size: 16 },
    heroShade: 0.5,
    effect: 'waves',
  },
  // "Lagoon + sand": the turquoise of the lagoon in the cover photo (public/MALDIVES WEB PAGE.jpg), deepened so white
  // text reads on it, with pale sandbank gold: the standard page recoloured (theme.layout 'standard': same sections, same
  // order, same sizes), the cover and facts strip included. Contrast (WCAG 2.1): #08727F on white 5.64:1, on the page
  // #FBFEFE 5.56:1, on the tint #EAF7F8 5.14:1; white on #08727F 5.64:1 and on #064C57 9.64:1; #2A2414 on the sand
  // #F3D08B 10.44:1; sand on #064C57 6.52:1 (on #08727F 3.82:1: large text only). Sand is never text on white or the pale
  // page. Text #12292E (14.98:1 on the page), muted #54696E (5.72:1). A theme also turns the heading motif off
  // (theme.ts), so the wave lines above no longer show.
  theme: {
    primary: '#08727F', primaryDark: '#064C57', accent: '#F3D08B', accentInk: '#2A2414', tint: '#EAF7F8', tintLine: '#C4E6EA', onPrimary: '#FFFFFF',
    pageBg: '#FBFEFE', ink: '#12292E', muted: '#54696E', line: '#DDEBED', layout: 'standard', cover: true,
    // The facts strip's labels in the primary and its border in the tint line.
    factsInPrimary: true,
    // Headings (the cover title, section and block headings) in Tenor Sans, 400, upright.
    headingFont: 'tenor-sans',
  },
  seo: {
    title: 'Maldives Tour Packages 2026–27: Malé, South Malé Atoll, Baa Atoll & More',
    description: 'Plan a Maldives trip from India: overwater villas in South Malé Atoll, sandbank picnics and reef snorkelling, in packages our specialists customise.',
    ogTitle: 'Maldives tours & trips 2026–27',
    ogDescription: 'Overwater villas, sandbanks and reefs in the Maldives, planned by specialists and fully customisable.',
  },
  analytics: { page: 'maldives', callbackKey: 'atk:maldives-callback' },
};
