// Japan. Packages, counts and prices come from the catalogue (lib/content.ts, country "Japan"); nothing here is a
// price or a count. Facts and their sources (research notes, 2026-11-18):
// - bestTime:
//   https://www.japan.travel/en/plan/weather/ (JNTO: spring “a comfortable time to get out and explore”; autumn “perfect for outdoor exploration”; autumn leaves late September – early December; rainy season begins May to June; typhoons August–September)
//   https://global.kyoto.travel/en/faq/detail.php?faq_id=4001 (Kyoto’s busiest seasons: cherry blossom, late March – early April, and autumn leaves, mid-November – early December)
// - currency:
//   https://en.wikipedia.org/wiki/Japanese_yen (symbol ¥, ISO JPY, issued by the Bank of Japan)
// - bestTimeByMonth:
//   https://en.wikipedia.org/wiki/Tokyo (climate table, Kitanomaru Park, Chiyoda, 1991–2020 normals, JMA): temp column = Tokyo mean daily maximum, rounded (Jan 9.8, Feb 10.9, Mar 14.2, Apr 19.4, May 23.6, Jun 26.1, Jul 29.9, Aug 31.3, Sep 27.5, Oct 22.0, Nov 16.7, Dec 12.0). Tokyo rainfall: Feb driest (56.5 mm), Oct wettest (234.8 mm), Sep 224.9 mm.
//   https://en.wikipedia.org/wiki/Kyoto (climate table, JMA 1991–2020) for reference: Kyoto highs Jan 9.1, Apr 20.1, Jul 32.0, Aug 33.7, Nov 17.3, Dec 11.6 °C; Kyoto is about 2 °C hotter than Tokyo in July–August.
//   https://www.japan.travel/en/in/cherryblossoms/ (Tokyo’s Ueno Park and Nakameguro: late March and early April)
//   https://global.kyoto.travel/en/faq/detail.php?faq_id=4001 (Kyoto cherry blossom late March – early April; autumn leaves mid-November – early December)
//   https://www.japan.travel/en/guide/may/ (Golden Week late April – early May, packed trains and hotels; May “neither too hot nor too cold”; second half of May before the June rainy season)
//   https://en.wikipedia.org/wiki/East_Asian_rainy_season (rainy season approximately 7 June – 20 July in the Kantō and Kansai regions)
//   https://www.japan.travel/en/plan/weather/ (summer “stiflingly hot and intensely humid”; typhoons August and September)
//   https://kyoto.travel/en/travel-inspiration/gion-matsuri-festival/ (Gion Matsuri through July)
// - bestTimeTips:
//   https://www.japan.travel/en/in/cherryblossoms/
//   https://global.kyoto.travel/en/faq/detail.php?faq_id=4001
//   https://www.japan.travel/en/guide/may/
//   https://en.wikipedia.org/wiki/East_Asian_rainy_season
//   https://www.japan.travel/en/plan/weather/
//   https://kyoto.travel/en/travel-inspiration/gion-matsuri-festival/
//   https://www.japan.travel/en/spot/30/ (Tenjin Matsuri 24–25 July)
//   https://en.wikipedia.org/wiki/Tokyo (October wettest month; winter precipitation low in Tokyo); https://en.wikipedia.org/wiki/Kyoto (Dec–Feb 53–65 mm)
// - faq:
//   Best-time answer: https://www.japan.travel/en/plan/weather/ ; https://global.kyoto.travel/en/faq/detail.php?faq_id=4001 ; https://www.japan.travel/en/in/cherryblossoms/ ; https://en.wikipedia.org/wiki/East_Asian_rainy_season
//   Visa answer deliberately states no rule (Thailand pattern). Cost answer uses {minPrice} only; the Japan package’s inclusions (lib/content.ts) don’t list flights, so the Thailand wording fits.
// - mapCities:
//   https://en.wikipedia.org/wiki/Tokyo (infobox 35.68972, 139.69222)
//   https://en.wikipedia.org/wiki/Hakone,_Kanagawa (infobox 35.18944, 139.02472)
//   https://en.wikipedia.org/wiki/Kyoto (infobox 35.01161, 135.76811)
//   https://en.wikipedia.org/wiki/Osaka (infobox 34.69389, 135.50222)
//   https://en.wikipedia.org/wiki/Mount_Fuji (summit 35.36083, 138.72750)
//   https://en.wikipedia.org/wiki/Nara,_Nara (infobox 34.68444, 135.80500)
//   https://en.wikipedia.org/wiki/Hiroshima (infobox 34.39139, 132.45194)
// - places:
//   https://www.japan.travel/en/destinations/kanto/tokyo/ (“Japan’s capital”; Sensoji “Tokyo’s most famous temple”; Harajuku and Shibuya shopping districts; “more Michelin-starred restaurants than any other city in the world”)
//   https://www.gotokyo.org/en/spot/45/index.html (Chidori-ga-fuchi moat of the Imperial Palace, cherry blossoms, rowing boats)
//   https://en.wikipedia.org/wiki/Hakone,_Kanagawa (spa town with hot springs in view of Mount Fuji; Fuji-Hakone-Izu National Park centred on Lake Ashi; tourist boats; Ōwakudani fumaroles by ropeway; Hakone Shrine)
//   https://en.wikipedia.org/wiki/Kyoto (seat of the imperial court from 794 to 1868/1869; roughly 2,000 temples and shrines; 17 monuments on UNESCO’s list in 1994)
//   https://en.wikipedia.org/wiki/Kiyomizu-dera (main hall veranda on tall pillars projecting over the hillside; part of Historic Monuments of Ancient Kyoto)
//   https://en.wikipedia.org/wiki/Osaka (third-most populous city proper in Japan; Osaka Castle 1583; Dōtonbori)
//   https://www.japan.travel/en/destinations/kansai/osaka/ (“best known for its food, fun and nightlife”; takoyaki, okonomiyaki; Dotombori neon; Osaka Castle grounds; Kyoto and Nara each a one-hour train ride from Osaka)
//   https://en.wikipedia.org/wiki/Mount_Fuji (3,776.24 m; UNESCO 2013 “Fujisan, sacred place and source of artistic inspiration”; Fuji Five Lakes incl. Lake Kawaguchi)
//   https://en.wikipedia.org/wiki/Nara,_Nara (capital 710–784; Tōdai-ji; tame sika deer in Nara Park; Kasuga-Taisha; Historic Monuments of Ancient Nara)
//   https://en.wikipedia.org/wiki/Hiroshima (Peace Memorial Park; Atomic Bomb Dome World Heritage Site since 1996)
//   https://en.wikipedia.org/wiki/Itsukushima_Shrine (UNESCO 1996; torii “appears to float in the water”; Itsukushima, popularly Miyajima, Hiroshima Prefecture)
// - festivals:
//   https://www.japan.travel/en/in/cherryblossoms/ (Tokyo blossoms late March – early April; hanami)
//   https://www.gotokyo.org/en/spot/45/index.html and https://www.gotokyo.org/en/spot/ev001/index.html (Chidorigafuchi night illumination, 26 Mar – 6 Apr in 2026)
//   https://kyoto.travel/en/news/Lightup_events.html (special openings and evening light-ups at some Kyoto temples and shrines in cherry blossom season)
//   https://kyoto.travel/en/travel-inspiration/gion-matsuri-festival/ (Yasaka Jinja’s midsummer festival through July; processions 17 July, 23 floats, and 24 July, 11 floats; yoiyama 14–16 and 21–23 July)
//   https://www.japan.travel/en/spot/30/ (Tenjin Matsuri: rituals 24 July; 100-boat parade on the Okawa River on the night of 25 July; fireworks; began 951 at Tenmangu Shrine)
// - discover:
//   https://www.japan.travel/en/destinations/kanto/tokyo/
//   https://en.wikipedia.org/wiki/Kyoto
//   https://en.wikipedia.org/wiki/Hakone,_Kanagawa
//   https://en.wikipedia.org/wiki/T%C5%8Dkaid%C5%8D_Shinkansen (Tokyo – Shin-Osaka, stopping at Odawara, the gateway to Hakone, and Kyoto)
//   https://www.japan.travel/en/destinations/kansai/osaka/
//   https://kyoto.travel/en/travel-inspiration/gion-matsuri-festival/
//   https://global.kyoto.travel/en/faq/detail.php?faq_id=4001
// - accent:
//   Contrast computed locally with the WCAG 2.1 relative-luminance formula.
// Accent: A clear indigo from Japan’s traditional indigo-dyed (aizome) cloth, paired with the pale pink of cherry blossom for the package’s spring season (no flag colours or emblems). Contrast: #2E4A8A on #FBF8F3 = 8.05:1; #F4B6C8 on #052943 = 8.81:1 (WCAG 2.1 relative-luminance formula).
// Photos: scripts/destination-photos/japan.json (credits in public/images/destinations/japan/CREDITS.md).
import { BUSINESS, importantInfo, whyBook } from './shared';
import type { DestinationConfig } from './types';

// seigaiha waves: Seigaiha (‘blue sea waves’) is the traditional Japanese pattern of overlapping fans of concentric arcs, used on textiles and ceramics. As a divider, draw one ro
const MOTIF = `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="22" viewBox="0 0 40 22" fill="none" stroke="#2E4A8A" stroke-opacity=".16" stroke-width="1"><path d="M0 22a20 20 0 0 1 40 0M6 22a14 14 0 0 1 28 0M12 22a8 8 0 0 1 16 0"/></svg>`;

export const japan: DestinationConfig = {
  slug: 'japan',
  name: 'Japan',
  catalogCountry: 'Japan',
  region: 'East Asia',
  heading: { accentWords: 'tours & trips', year: '2026–27' },
  heroIntro: 'Cherry blossom along Tokyo’s palace moats, Mount Fuji views over Hakone’s Lake Ashi and Kyoto’s temples and old streets, planned by Japan specialists and fully customisable.',
  packagePhotos: { 'japan-cherry-blossom-trail': ['mosaic-2', 'mosaic-1', 'mosaic-3'] },
  searchWords: ['Tokyo', 'Kyoto', 'Cherry blossom', 'Luxury', 'Tokyo + Kyoto'],
  askExample: 'e.g. Can we add a night in Nara and time it for the cherry blossom?',
  // Chureito Pagoda and Mount Fuji, cut for the wide cover (3840 × 1420) plus a 1200 × 1500 phone crop.
  hero: { image: 'fuji-wide', mobileImage: 'fuji-wide-mobile' },
  bestTime: 'Mar – May, Oct – Nov',
  currency: 'Japanese Yen (¥)',
  ...BUSINESS,
  places: {
    Tokyo: { blurb: 'Japan’s capital: Senso-ji temple in Asakusa, the Imperial Palace moats, the shopping streets of Harajuku and Shibuya, and more Michelin-starred restaurants than any other city.', image: 'mosaic-2' },
    Hakone: { blurb: 'A hot-spring town in Fuji-Hakone-Izu National Park: boat trips on Lake Ashi, the steaming Owakudani valley by ropeway and, on clear days, views of Mount Fuji.', image: 'mosaic-1' },
    Kyoto: { blurb: 'Japan’s imperial capital for more than 1,000 years, with around 2,000 temples and shrines, including Kiyomizu-dera, whose wooden veranda juts out over the hillside.', image: 'hero' },
    Osaka: { blurb: 'Japan’s third-largest city, known for its food and nightlife: takoyaki, okonomiyaki, the neon of Dotonbori and Osaka Castle in its park.', image: 'mosaic-3' },
    'Mount Fuji': { blurb: 'Japan’s highest mountain at 3,776 m and a UNESCO World Heritage Site since 2013, seen across the Fuji Five Lakes, such as Lake Kawaguchi, and from Hakone.' },
    Nara: { blurb: 'Japan’s capital from 710 to 784, about an hour by train from Osaka: Todai-ji temple, Kasuga Taisha shrine and the tame deer of Nara Park.' },
    Hiroshima: { blurb: 'The Peace Memorial Park and the Atomic Bomb Dome, a World Heritage Site since 1996, with the ‘floating’ torii of Itsukushima Shrine on nearby Miyajima.' },
  },
  mapCities: ['Tokyo', 'Hakone', 'Kyoto', 'Osaka', 'Mount Fuji', 'Nara', 'Hiroshima'],
  discover: {
    intro: [
      'Japan fits a great deal into one trip: Tokyo’s temples, palace gardens and busy shopping streets, hot-spring towns in sight of Mount Fuji, and Kyoto, the imperial capital for more than a thousand years, with around 2,000 temples and shrines.',
      'Most first trips start in Tokyo, with Senso-ji in Asakusa, the Imperial Palace moats and Shibuya, then head to Hakone for a night among its hot springs, a boat trip on Lake Ashi and, on clear days, views of Mount Fuji. The bullet train runs on to Kyoto and Osaka, a city known for its food, and Nara is about an hour from Osaka by train.',
      'Every AsiaTripKart package is built by our Japan specialists and can be changed: swap a hotel, add a night, add Nara or Hiroshima, or time your trip for cherry blossom season in late March and early April, or for Kyoto’s Gion Matsuri in July.',
    ],
    mosaic: [
      { image: 'mosaic-1', label: 'Lake Ashi, Hakone' },
      { image: 'mosaic-2', label: 'Chidorigafuchi, Tokyo' },
      { image: 'mosaic-3', label: 'Osaka Castle' },
    ],
  },
  bestTimeByMonth: [
    { month: 'Jan', level: 'good', temp: '10°', note: 'Cold, dry winter days' },
    { month: 'Feb', level: 'good', temp: '11°', note: 'Cold; driest in Tokyo' },
    { month: 'Mar', level: 'peak', temp: '14°', note: 'Sakura from late March' },
    { month: 'Apr', level: 'peak', temp: '19°', note: 'Sakura early Apr; mild' },
    { month: 'May', level: 'peak', temp: '24°', note: 'Mild; Golden Week crowds' },
    { month: 'Jun', level: 'rainy', temp: '26°', note: 'Rainy season (tsuyu)' },
    { month: 'Jul', level: 'hot', temp: '30°', note: 'Gion Matsuri; hot, humid' },
    { month: 'Aug', level: 'hot', temp: '31°', note: 'Hottest; typhoons possible' },
    { month: 'Sep', level: 'rainy', temp: '28°', note: 'Typhoon risk; still warm' },
    { month: 'Oct', level: 'good', temp: '22°', note: 'Cooler; wettest in Tokyo' },
    { month: 'Nov', level: 'peak', temp: '17°', note: 'Autumn leaves in Kyoto' },
    { month: 'Dec', level: 'good', temp: '12°', note: 'Cold, dry; early-Dec leaves' },
  ],
  bestTimeTips: [
    { title: 'Mar – May: cherry blossom and spring', body: 'Cherry blossom reaches Tokyo and Kyoto in late March and early April, one of Kyoto’s two busiest times of year, so book early. Golden Week (late April to early May) fills trains and hotels; the second half of May is mild, before the June rains.' },
    { title: 'Jun – Sep: rain, heat and festivals', body: 'The rainy season runs from about early June to mid-July, then summer is hot and humid, and typhoons can disrupt plans in August and September. It’s also festival season: Kyoto’s Gion Matsuri fills July and Osaka’s Tenjin Matsuri is on 24–25 July.' },
    { title: 'Oct – Feb: autumn leaves and dry winters', body: 'Autumn colours reach Kyoto from mid-November to early December, its other busy season; October can still be wet in Tokyo. Winter in Tokyo, Kyoto and Osaka is cold but mostly dry.' },
  ],
  whyBook: whyBook('Japan’s cities, seasons and rail routes'),
  faq: [
    { q: 'Do Indian passport holders need a visa for Japan?', a: 'Japan’s entry rules for Indian travellers change from time to time, so we don’t publish a fixed rule here. Our visa desk confirms the current requirement for your dates when you enquire, and packages marked “Visa” include the paperwork.' },
    { q: 'What is the best time to visit Japan?', a: 'March to May and October to November are the most popular times: cherry blossom reaches Tokyo and Kyoto in late March and early April, and Kyoto’s autumn leaves turn from mid-November to early December. The rainy season runs from about early June to mid-July, July and August are hot and humid, typhoons are possible in August and September, and winter is cold but mostly dry.' },
    { q: 'How much does a Japan trip cost from India?', a: 'Our Japan packages start from {minPrice} per person on twin sharing for hotels, transfers and sightseeing. Flights are optional and quoted separately, so you can use your own or ask us to add them.' },
    { q: 'What is included in a Japan package?', a: 'Each package lists exactly what it covers: hotels with breakfast, airport and inter-city transfers, the sightseeing in the itinerary and, where marked, meals, visa assistance or a tour manager. Flights, personal expenses and tips are not included unless stated.' },
    { q: 'Can I change the hotels or add nights?', a: 'Yes. Every package can be customised: change hotel category, add or remove nights, switch to private transfers, or add places like Nara, Hiroshima or a night by the lakes below Mount Fuji.' },
  ],
  importantInfo: importantInfo('cherry blossom season, Golden Week, autumn colours'),
  seasonalBanners: [],
  styles: ['luxury', 'festival', 'family', 'honeymoon', 'customisable', 'adventure'],
  festivalChip: 'Festivals (cherry blossom)',
  buildYourOwnImage: 'mosaic-3',
  callbackImage: 'hero',
  accent: {
    color: '#2E4A8A',
    onDark: '#F4B6C8',
    motif: { name: 'seigaiha waves', svg: MOTIF, size: 22 },
    effect: 'sakura',
  },
  // Page theme below the hero: deep indigo (aizome) with sakura pink, in Zen Kaku Gothic New. Contrast (WCAG 2.1):
  // #0B2F66 on the cream page #FBF8F3 = 12.29:1, on the tint #FDF1F4 = 11.82:1; white on #0B2F66 = 13.02:1;
  // #0B2F66 on the pink #F3A6BF = 6.83:1; #F3A6BF on #082552 = 7.89:1. Pink is never text on cream or white.
  theme: { primary: '#0B2F66', primaryDark: '#082552', accent: '#F3A6BF', accentInk: '#0B2F66', tint: '#FDF1F4', onPrimary: '#FFFFFF', font: 'zen-kaku-gothic-new' },
  // Seasons, kept in line with bestTimeByMonth above: Mar–May peak (sakura late Mar–early Apr, mild May); Jun–Aug rainy
  // season then hot, with Gion Matsuri and Tenjin Matsuri's fireworks (bestTimeTips sources); Oct–Nov cooler with
  // Kyoto's autumn leaves (October is Tokyo's wettest month, so no "clear skies"); Dec–Feb cold and mostly dry, Fuji
  // snow-capped (Mount Fuji photos) and Hakone's hot springs. Text on each fill ≥ 8:1 (WCAG 2.1).
  nativeName: { text: '日本', lang: 'ja' },
  // No moving birds on the current poster (japan1.0.png): the cut-outs and eraser in public/cover images/japan-birds/
  // were made for japan1.png, whose birds sit elsewhere on a pink sky. Set back to true with cut-outs for this poster.
  coverBirds: false,
  seasons: [
    { native: '春', name: 'Spring', months: 'Mar – May', line: 'Cherry blossom and mild days', color: '#F3A6BF', ink: '#5A1F38' },
    { native: '夏', name: 'Summer', months: 'Jun – Aug', line: 'Festivals, fireworks and green hills', color: '#8FD0C0', ink: '#0F4A40' },
    { native: '秋', name: 'Autumn', months: 'Oct – Nov', line: 'Red maple leaves and cooler days', color: '#F0A068', ink: '#5A2A0C' },
    { native: '冬', name: 'Winter', months: 'Dec – Feb', line: 'Snow, hot springs and Mount Fuji views', color: '#BFD4EC', ink: '#12305A' },
  ],
  // Lines from the place blurbs above. Photos: scripts/destination-photos/japan.json (credits in CREDITS.md).
  placeTiles: {
    Tokyo: { native: '東京', line: 'Senso-ji, the palace moats and Shibuya', image: 'place-tokyo' },
    Hakone: { native: '箱根', line: 'Hot springs and boat trips on Lake Ashi', image: 'place-hakone' },
    Kyoto: { native: '京都', line: 'Around 2,000 temples and shrines', image: 'hero-mobile' },
    Osaka: { native: '大阪', line: 'The castle, Dotonbori and street food', image: 'place-osaka' },
    'Mount Fuji': { native: '富士山', line: 'Japan’s highest peak, seen from the lakes', image: 'fuji-wide-mobile' },
    Nara: { native: '奈良', line: 'Todai-ji and the deer of Nara Park', image: 'place-nara' },
  },
  seo: {
    title: 'Japan Tour Packages 2026–27: Tokyo, Kyoto, Mount Fuji & More',
    description: 'Plan a Japan trip from India: cherry blossom in Tokyo, Mount Fuji views from Hakone and Kyoto’s temples, in packages our specialists customise.',
    ogTitle: 'Japan tours & trips 2026–27',
    ogDescription: 'Tokyo, Hakone, Kyoto and Osaka, planned by Japan specialists and fully customisable.',
  },
  analytics: { page: 'japan', callbackKey: 'atk:japan-callback' },
};
