// Cambodia. Packages, counts and prices come from the catalogue (lib/content.ts); nothing here is a
// price or a count (the catalogue has no Cambodia trips yet: the page shows the "new trips" card). Facts and their sources (research notes, 2026-11-18):
// - bestTime:
//   https://www.lonelyplanet.com/articles/best-time-to-visit-cambodia (via search snippet; page returns 403 to scripts): “the comparatively cooler months of November to February are the most popular time to visit Cambodia”; Angkor “peak season is from November to February, when the weather is dry and cooler, although it’s still hot”
//   https://en.wikipedia.org/wiki/Cambodia (south-west monsoon rain May–October, north-east monsoon dry season November–April; up to 40 °C around April)
// - currency:
//   https://en.wikipedia.org/wiki/Cambodian_riel (symbol ៛, ISO KHR, issued by the National Bank of Cambodia; “the United States dollar is also used, particularly in urban Cambodia and tourist areas”)
//   https://en.wikipedia.org/wiki/Cambodia (infobox: riel de jure and de facto; US dollar de facto)
//   https://opendevelopmentcambodia.net/news/central-bank-seeks-to-promote-riel-use/ (National Bank of Cambodia’s riel-promotion policy, i.e. the dollar’s wide use is acknowledged by the central bank; secondary report, not an NBC document)
// - bestTimeByMonth:
//   https://en.wikipedia.org/wiki/Siem_Reap (climate table, Siem Reap–Angkor station, Deutscher Wetterdienst, 1997–2010): temp column = Siem Reap mean daily maximum, rounded (Jan 31.7, Feb 33.5, Mar 34.9, Apr 35.8, May 34.8, Jun 33.6, Jul 32.9, Aug 32.4, Sep 31.7, Oct 31.5, Nov 31.2, Dec 30.6). Rainfall: Feb 4.7 mm (driest), May 149.7, Sep 287.7 (wettest), Oct 199.6, Nov 51.3, Dec 7.3 mm.
//   https://en.wikipedia.org/wiki/Phnom_Penh (DWD climate table, for reference: highs 30.8–35.3 °C, April hottest, September wettest 270.9 mm)
//   https://www.timeanddate.com/holidays/cambodia/2027 (Khmer New Year 14–16 Apr, Pchum Ben 29 Sep–1 Oct, Water Festival 12–14 Nov 2027)
// - bestTimeTips:
//   https://www.lonelyplanet.com/articles/best-time-to-visit-cambodia (search snippet)
//   https://en.wikipedia.org/wiki/Siem_Reap (climate table)
//   https://en.wikipedia.org/wiki/Tonl%C3%A9_Sap (lake 2,500–3,000 km² in the dry season, up to 16,000 km² in the rainy season)
//   https://www.timeanddate.com/holidays/cambodia/2027
// - faq:
//   Best-time answer: Lonely Planet (search snippet), Wikipedia Cambodia climate and Siem Reap climate table.
//   Visa answer deliberately states no rule (Thailand pattern, “trips marked “Visa”” as the task asks). Cost answer is the no-package wording given in the task, with no numbers.
// - mapCities:
//   https://en.wikipedia.org/wiki/Siem_Reap (13.36222, 103.85972)
//   https://en.wikipedia.org/wiki/Phnom_Penh (11.56944, 104.92111)
//   https://en.wikipedia.org/wiki/Battambang (13.100, 103.200)
//   https://en.wikipedia.org/wiki/Kampong_Phluk (Tonle Sap pin = Kampong Phluk stilt village, 13.209, 103.9736, Siem Reap Province)
//   https://en.wikipedia.org/wiki/Kampot_(city) (10.600, 104.167)
//   https://en.wikipedia.org/wiki/Koh_Rong (10.717, 103.250)
// - places:
//   https://en.wikipedia.org/wiki/Angkor (UNESCO 1992; Angkor Wat built by Suryavarman II 1113–1150; Bayon at the centre of Angkor Thom with face towers, Jayavarman VII)
//   https://en.wikipedia.org/wiki/Ta_Prohm (founded 1186 by Jayavarman VII; trees growing from the ruins; left largely as found)
//   https://en.wikipedia.org/wiki/Royal_Palace,_Phnom_Penh (begun 1866; Throne Hall; Silver Pagoda; where the Tonle Sap and Mekong meet)
//   https://en.wikipedia.org/wiki/Phnom_Penh (confluence of the Tonle Sap and Mekong; Sisowath Quay; National Museum)
//   https://en.wikipedia.org/wiki/Battambang (Sangkae River; French-era grid; bamboo train; Phare Ponleu Selpak; now third-largest city)
//   https://en.wikipedia.org/wiki/Tonl%C3%A9_Sap (largest freshwater lake in South-East Asia; seasonal flow reversal)
//   https://en.wikipedia.org/wiki/Kampong_Phluk (houses on stilts 6–9 m)
//   https://en.wikipedia.org/wiki/Kampot_(city) (Praek Tuek Chhu River ~5 km from the Gulf of Thailand; 19th-century French colonial centre; pepper; Bokor Hill Station in the province)
//   https://en.wikipedia.org/wiki/Koh_Rong (second-largest island; ~25 km off Sihanoukville; Long Set and Sok San beaches; ferries 30–45 min)
//   https://en.wikipedia.org/wiki/Sihanoukville (ferries to Koh Rong)
// - festivals:
//   https://en.wikipedia.org/wiki/Public_holidays_in_Cambodia (Khmer New Year the most important festival, about three days; Pchum Ben three days in Sep/Oct, offerings to monks for deceased relatives; Water Festival three days in Oct/Nov)
//   https://en.wikipedia.org/wiki/Bon_Om_Touk (end of the monsoon; change in the Tonle Sap River’s flow; dragon-boat races along Sisowath Quay; lantern-lit floats at night)
//   https://www.timeanddate.com/holidays/cambodia/2027 (2027 dates; the page notes some dates may be preliminary)
// - discover:
//   https://en.wikipedia.org/wiki/Cambodia
//   https://en.wikipedia.org/wiki/Tonl%C3%A9_Sap
//   https://en.wikipedia.org/wiki/Angkor
//   https://en.wikipedia.org/wiki/Ta_Prohm
//   https://en.wikipedia.org/wiki/Royal_Palace,_Phnom_Penh
// - accent:
//   Contrast computed locally with the WCAG 2.1 relative-luminance formula.
// Accent: The warm red-brown of laterite and weathered sandstone, the stones of Angkor’s temples, with a pale sandstone tint for text on dark photos (no flag, emblem or religious figure). Contrast: #9A4A2B on #FBF8F3 = 5.85:1; #E6A97A on #052943 = 7.35:1 (WCAG 2.1 relative-luminance formula).
// Photos: scripts/destination-photos/cambodia.json (credits in public/images/destinations/cambodia/CREDITS.md).
import { BUSINESS, importantInfo, whyBook } from './shared';
import type { DestinationConfig } from './types';

// lotus-bud lintel line: Based on the geometric bands carved along Khmer lintels and on the lotus-bud outline of Angkor Wat’s towers, with no figures. Drawn as one continuous stroke: a 
const MOTIF = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="20" viewBox="0 0 64 20" fill="none" stroke="#9A4A2B" stroke-opacity=".18" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"><path d="M0 16H12C15 16 17 14 19 10.5C21 7 23 5 24 2C25 5 27 7 29 10.5C31 14 33 16 36 16H44.5M51.5 16H64"/><path d="M48 12.5L51.5 16L48 19.5L44.5 16Z"/></svg>`;

export const cambodia: DestinationConfig = {
  slug: 'cambodia',
  name: 'Cambodia',
  region: 'South-East Asia',
  heading: { accentWords: 'tours & trips', year: '2026–27' },
  heroIntro: 'Sunrise at Angkor Wat, the tree-root temple of Ta Prohm, Bayon’s carved stone faces and Phnom Penh’s Royal Palace by the river, planned by Cambodia specialists and fully customisable.',
  searchWords: ['Angkor Wat', 'Siem Reap', 'Family', 'Culture', 'Siem Reap + Phnom Penh'],
  askExample: 'e.g. Can we spend three days at Angkor and add Phnom Penh in December?',
  hero: { image: 'hero', mobileImage: 'hero-mobile' },
  bestTime: 'Nov – Feb',
  currency: 'Cambodian Riel (៛)',
  ...BUSINESS,
  places: {
    'Siem Reap': { blurb: 'Gateway to Angkor, a UNESCO World Heritage Site: sunrise at Angkor Wat, the tree-wrapped ruins of Ta Prohm and the stone face towers of the Bayon.', image: 'hero' },
    'Phnom Penh': { blurb: 'Cambodia’s capital where the Tonle Sap meets the Mekong: the Royal Palace and Silver Pagoda, the National Museum and the Sisowath Quay riverfront.', image: 'mosaic-3' },
    Battambang: { blurb: 'Cambodia’s third city on the Sangkae River, with French-era streets, the bamboo train and the Phare Ponleu Selpak circus.' },
    'Tonle Sap (Kampong Phluk)': { blurb: 'South-East Asia’s largest freshwater lake, which swells several times over in the rainy season; Kampong Phluk’s houses stand on stilts 6–9 m tall.' },
    Kampot: { blurb: 'A riverside town of 19th-century French colonial buildings near the Gulf of Thailand, known for its pepper and Bokor Hill Station.' },
    'Koh Rong': { blurb: 'Cambodia’s second-largest island, about 25 km off Sihanoukville by fast ferry, with long sandy beaches such as Long Set and Sok San.' },
  },
  mapCities: ['Siem Reap', 'Phnom Penh', 'Battambang', 'Tonle Sap (Kampong Phluk)', 'Kampot', 'Koh Rong'],
  discover: {
    intro: [
      'Cambodia sits between Thailand, Laos and Vietnam, with the Mekong running through it and the Tonle Sap, South-East Asia’s largest freshwater lake, at its heart. Its best-known sights are the temples of Angkor, the capital of the Khmer Empire, near the town of Siem Reap.',
      'Most first trips start in Siem Reap, with sunrise over Angkor Wat, built in the early 12th century, then Ta Prohm, left wrapped in tree roots, and the face towers of the Bayon in Angkor Thom. Angkor has been a UNESCO World Heritage Site since 1992. Phnom Penh adds the Royal Palace and Silver Pagoda by the riverfront, and Battambang, Kampot and Koh Rong are easy additions.',
      'Every AsiaTripKart Cambodia trip is built by our specialists and can be changed: choose your hotels, add a boat trip to a Tonle Sap stilt village, take extra days at Angkor, or time your visit for Khmer New Year in April or the Water Festival in October or November.',
    ],
    mosaic: [
      { image: 'mosaic-1', label: 'Ta Prohm, Angkor' },
      { image: 'mosaic-2', label: 'Bayon, Angkor Thom' },
      { image: 'mosaic-3', label: 'Royal Palace, Phnom Penh' },
    ],
  },
  bestTimeByMonth: [
    { month: 'Jan', level: 'peak', temp: '32°', note: 'Dry, sunny; peak season' },
    { month: 'Feb', level: 'peak', temp: '34°', note: 'Driest month, warming up' },
    { month: 'Mar', level: 'good', temp: '35°', note: 'Hot and mostly dry' },
    { month: 'Apr', level: 'hot', temp: '36°', note: 'Hottest; Khmer New Year' },
    { month: 'May', level: 'rainy', temp: '35°', note: 'Hot; rains begin' },
    { month: 'Jun', level: 'rainy', temp: '34°', note: 'Green season showers' },
    { month: 'Jul', level: 'rainy', temp: '33°', note: 'Rainy, fewer crowds' },
    { month: 'Aug', level: 'rainy', temp: '32°', note: 'Wet, lush temples' },
    { month: 'Sep', level: 'rainy', temp: '32°', note: 'Wettest month; Pchum Ben' },
    { month: 'Oct', level: 'rainy', temp: '32°', note: 'Rains easing; lake is high' },
    { month: 'Nov', level: 'peak', temp: '31°', note: 'Dry begins; Water Festival' },
    { month: 'Dec', level: 'peak', temp: '31°', note: 'Dry and least hot' },
  ],
  bestTimeTips: [
    { title: 'Nov – Feb: peak season', body: 'The dry, relatively cooler months and the most popular time for Angkor: clear mornings for sunrise at Angkor Wat, though days still reach the low 30s °C. Book early around Christmas and New Year.' },
    { title: 'Mar – Apr: hot and dry', body: 'The hottest time of year, with highs around 35–36°C in Siem Reap, so plan temple visits for early morning and late afternoon. Khmer New Year (14–16 April 2027) is a national holiday.' },
    { title: 'May – Oct: green season', body: 'The south-west monsoon brings afternoon rain, green rice fields and fewer visitors at Angkor. The Tonle Sap lake swells to several times its dry-season size, so its stilt villages are surrounded by water.' },
  ],
  whyBook: whyBook('Cambodia’s temples, cities and seasons'),
  faq: [
    { q: 'Do Indian passport holders need a visa for Cambodia?', a: 'Cambodia’s entry rules for Indian travellers change from time to time, so we don’t publish a fixed rule here. Our visa desk confirms the current requirement for your dates when you enquire, and trips marked “Visa” include the paperwork.' },
    { q: 'What is the best time to visit Cambodia?', a: 'November to February is the most popular time: dry, sunny and a little less hot, ideal for Angkor at sunrise. March and April are the hottest months, and May to October is the rainy season, with afternoon showers, green landscapes, fewer crowds and a full Tonle Sap lake.' },
    { q: 'How much does a Cambodia trip cost from India?', a: 'Every Cambodia trip is planned to your dates and budget: tell us what you want and we’ll send a free quote with hotels, transfers and sightseeing priced.' },
    { q: 'What is included in a Cambodia package?', a: 'Each quote lists exactly what it covers: hotels with breakfast, airport and inter-city transfers, the sightseeing you choose (such as the Angkor temples, Phnom Penh’s Royal Palace or a Tonle Sap boat trip) and, where marked, meals, visa assistance or a guide. Flights, personal expenses and tips are not included unless stated.' },
    { q: 'Can I change the hotels or add nights?', a: 'Yes. Every Cambodia trip is built to order: choose your hotel category, add or remove nights, switch to private transfers, take an extra day at Angkor or add places like Battambang, Kampot or Koh Rong.' },
  ],
  importantInfo: importantInfo('Khmer New Year, Christmas, New Year'),
  seasonalBanners: [],
  styles: ['family', 'adventure', 'honeymoon', 'budget', 'customisable', 'festival'],
  buildYourOwnImage: 'mosaic-2',
  callbackImage: 'mosaic-1',
  accent: {
    color: '#9A4A2B',
    onDark: '#E6A97A',
    motif: { name: 'lotus-bud lintel line', svg: MOTIF, size: 20 },
    heroShade: 0.2,
  },
  // "Angkor sky blue + gold": the deep blue of the sky in the cover photo (public/cambodia.png; also the blue of
  // Cambodia's flag) with temple gold: the standard page recoloured (theme.layout 'standard': same sections, same order,
  // same sizes), the cover band and facts strip included. It takes over from the terracotta accent above (the theme
  // redefines --dest-accent and turns the heading motif off, theme.ts). Contrast (WCAG 2.1): white on #1D4FA0 7.84:1,
  // on #143874 11.37:1; #1D4FA0 on the page #FBFCFF 7.64:1, on the tint 7.04:1; gold on #1D4FA0 5.51:1, on #143874
  // 7.98:1; #2A1E0A on the gold 11.45:1. Gold is never text on the pale page. Text #15203A 15.75:1, muted #586279 5.95:1.
  theme: {
    primary: '#1D4FA0', primaryDark: '#143874', accent: '#FFD27A', accentInk: '#2A1E0A', tint: '#EEF3FC', tintLine: '#D0DDF3', onPrimary: '#FFFFFF',
    pageBg: '#FBFCFF', ink: '#15203A', muted: '#586279', line: '#E1E7F2', layout: 'standard', cover: true,
    // The facts strip's labels in the primary and its border in the tint line; the "new trips" box's dashed border in
    // the tint line; the short line before eyebrows in the primary.
    factsInPrimary: true,
    emptyInTintLine: true,
    kickerLinePrimary: true,
    // Headings (the cover title, section and block headings) in Marcellus, 400, upright, letter-spacing 0.
    headingFont: 'marcellus',
  },
  seo: {
    title: 'Cambodia Tour Packages 2026–27: Angkor Wat, Siem Reap, Phnom Penh & More',
    description: 'Plan a Cambodia trip from India: sunrise at Angkor Wat, Ta Prohm and the Bayon, Phnom Penh’s Royal Palace and the Tonle Sap, built by our specialists.',
    ogTitle: 'Cambodia tours & trips 2026–27',
    ogDescription: 'Angkor’s temples, Phnom Penh and the Tonle Sap, planned by Cambodia specialists and fully customisable.',
  },
  analytics: { page: 'cambodia', callbackKey: 'atk:cambodia-callback' },
};
