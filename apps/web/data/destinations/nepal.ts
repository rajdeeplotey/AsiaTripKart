// Nepal. Packages, counts and prices come from the catalogue (lib/content.ts, country "Nepal"); nothing here is a
// price or a count. Facts and their sources (research notes, 2026-11-18):
// - heroIntro:
//   https://en.wikipedia.org/wiki/Pokhara (Phewa Lake, Sarangkot hilltop viewpoint, Machhapuchchre 6,993 m and the Annapurnas visible from the city)
//   https://ntb.gov.np/en/the-beauty-of-pokhara-in-autumn (Nepal Tourism Board: Annapurna range and Machhapuchhre, Phewa Lake)
//   https://en.wikipedia.org/wiki/Kathmandu_Valley (seven World Heritage sites: three Durbar Squares, Swayambhunath, Boudhanath, Pashupatinath, Changu Narayan)
// - discover:
//   https://en.wikipedia.org/wiki/Nepal (borders Tibet AR of China to the north and India to the south, east and west; eight of the world’s ten highest mountains; southern lowland plains or Terai)
//   https://en.wikipedia.org/wiki/Kathmandu_Valley (UNESCO 1979; seven sites)
//   https://en.wikipedia.org/wiki/Swayambhunath (complex atop a hill west of Kathmandu city)
//   https://en.wikipedia.org/wiki/Pokhara (about 200 km west of Kathmandu; Phewa Lake; Sarangkot; paragliding; Annapurna Cable Car)
//   https://en.wikipedia.org/wiki/Lumbini (birthplace of the Buddha according to Buddhist tradition)
//   https://ntb.gov.np/en/the-beauty-of-pokhara-in-autumn (Dashain late September to October; Tihar October to November, festival of lights)
// - bestTime:
//   https://ntb.gov.np/en/plan-your-trip/about-nepal/climate (Nepal Tourism Board: best time spring and autumn; clearest skies after the monsoon in October and November; monsoon June–September brings 80% of the rain; can be visited year-round)
//   https://en.wikipedia.org/wiki/Kathmandu and https://en.wikipedia.org/wiki/Pokhara (WMO 1991–2020: Dec–Feb dry, 7.8–35.1 mm a month) — ‘Oct – Apr’ = the post-monsoon autumn plus the dry winter and spring; see TODO.md
// - currency:
//   https://en.wikipedia.org/wiki/Nepalese_rupee (Nepalese rupee, symbol रु, ISO NPR, issued by Nepal Rastra Bank)
// - mapCities:
//   https://en.wikipedia.org/wiki/Kathmandu (27.71000, 85.32000)
//   https://en.wikipedia.org/wiki/Pokhara (28.20833, 83.98889)
//   https://en.wikipedia.org/wiki/Bhaktapur (27.67222, 85.42778)
//   https://en.wikipedia.org/wiki/Nagarkot (27.7236, 85.5247)
//   https://en.wikipedia.org/wiki/Sauraha (Chitwan pin = Sauraha village, 27.57472, 84.49361, the usual base for Chitwan National Park; park centre per https://en.wikipedia.org/wiki/Chitwan_National_Park is 27.5, 84.3333)
//   https://en.wikipedia.org/wiki/Lumbini (27.48139, 83.27583)
// - places:
//   https://en.wikipedia.org/wiki/Kathmandu_Valley (seven World Heritage sites, inscribed 1979)
//   https://en.wikipedia.org/wiki/Swayambhunath (hilltop, west of Kathmandu city)
//   https://en.wikipedia.org/wiki/Pokhara (about 200 km west of Kathmandu; Phewa Lake; Sarangkot viewpoint; paragliding; Machhapuchchre)
//   https://en.wikipedia.org/wiki/Bhaktapur (about 13 km from Kathmandu; Durbar Square; Nyatapola, a five-roofed pagoda completed in 1702; juju dhau yoghurt from buffalo milk)
//   https://en.wikipedia.org/wiki/Nagarkot (32 km from Kathmandu, Bhaktapur District; panoramic Himalayan views including Everest on clear days; sunrise)
//   https://en.wikipedia.org/wiki/Chitwan_National_Park (UNESCO 1984; Indian rhinoceros, Bengal tiger)
//   https://ntb.gov.np/en/experiencing-wildlife (Chitwan trips: wildlife safari, canoe ride, Tharu village tour; one-horned rhinoceros, Royal Bengal tiger)
//   https://trade.ntb.gov.np/tourist-activities/jungle-safari/ (jungle safaris in jeeps at Chitwan; the blurb deliberately does not mention elephant-back safaris)
//   https://ntb.gov.np/sauraha (Sauraha: where tourists stop before their jungle adventure, on the Rapti River)
//   https://en.wikipedia.org/wiki/Lumbini (birthplace per Buddhist tradition; UNESCO 1997; Maya Devi Temple; Ashoka Pillar; monastic zone)
//   https://ntb.gov.np/lumbini-the-birthplace-of-buddhism (Ashoka Pillar; monasteries built by different Buddhist communities, e.g. Chinese and Thai; World Heritage Site)
// - bestTimeByMonth:
//   https://en.wikipedia.org/wiki/Kathmandu (climate table, Tribhuvan International Airport, 1,337 m, 1991–2020 normals, WMO / Department of Hydrology and Meteorology): temp column = Kathmandu mean daily maximum, rounded (Jan 19.2, Feb 22.1, Mar 26.0, Apr 28.6, May 29.2, Jun 29.5, Jul 28.7, Aug 29.0, Sep 28.6, Oct 27.2, Nov 23.6, Dec 20.2). Rain (mm): Jan 15.2, Feb 23.6, Mar 38.0, Apr 62.9, May 128.8, Jun 241.4, Jul 384.1 (wettest), Aug 342.7, Sep 207.8, Oct 43.3, Nov 6.4, Dec 7.8.
//   https://en.wikipedia.org/wiki/Pokhara (climate table, Pokhara Airport, 827 m, 1991–2020, WMO): highs Jan 19.9 … Jun 30.8 … Dec 21.0 °C (about 1 °C warmer than Kathmandu); rain Jan 21.6, Feb 35.1, Mar 63.7, Apr 141.7, May 354.7, Jun 648.2, Jul 941.0 (wettest), Aug 839.4, Sep 635.0, Oct 159.2, Nov 17.2, Dec 11.5 mm; year 3,868 mm vs Kathmandu 1,502 mm.
//   https://ntb.gov.np/en/plan-your-trip/about-nepal/climate (monsoon June–September; clearest skies October–November; rhododendrons bloom in spring)
//   https://www.timeanddate.com/holidays/nepal/2026 (Holi Purnima 19 Mar 2026 hills / 20 Mar Terai; Dashain 11–21 Oct 2026; Tihar 8–10 Nov 2026)
// - bestTimeTips:
//   https://ntb.gov.np/en/plan-your-trip/about-nepal/climate
//   https://ntb.gov.np/en/the-beauty-of-pokhara-in-autumn
//   https://en.wikipedia.org/wiki/Kathmandu and https://en.wikipedia.org/wiki/Pokhara (Dec–Feb highs 19.2–22.7 °C; Pokhara annual rain 3,868 mm vs Kathmandu 1,502 mm; May rain 129 mm Kathmandu / 355 mm Pokhara)
// - faq:
//   https://ntb.gov.np/en/plan-your-trip/about-nepal/climate (best-time answer)
//   Visa answer deliberately states no rule (Thailand pattern); the line about packages marked “Visa” was left out because Nepal packages may not carry a visa item. Cost answer uses {minPrice} only.
// - festivals:
//   https://ntb.gov.np/en/the-beauty-of-pokhara-in-autumn (Dashain: late September to October, ‘Nepal’s biggest festival, celebrating the triumph of good over evil’; Tihar: October to November, festival of lights with oil lamps, candles and fireworks)
//   https://www.timeanddate.com/holidays/nepal/2026 (2026 public holidays: Ghatasthapana 11 Oct, Phulpati 17 Oct, Ashtami 19 Oct, Nawami 20 Oct, Dashami 21 Oct; Laxmi Puja 8 Nov, Gobardhan Puja 9 Nov, Bhai Tika 10 Nov; Buddha Jayanti 1 May). The 2027 page says holidays are not announced yet.
//   https://en.wikipedia.org/wiki/Lumbini (the Buddha’s birthplace)
// - accent:
//   Contrast computed locally with the WCAG 2.1 relative-luminance formula.
// Accent: The deep blue of the clear post-monsoon sky above Machapuchare and the Annapurnas (the hero photo), also the blue pennant in every prayer-flag string; a landscape colour, not taken from the flag. Contrast: #1E5F94 on #FBF8F3 = 6.35:1; #8EC9F0 on #052943 = 8.37:1 (WCAG 2.1 relative-luminance formula, computed locally).
// Photos: scripts/destination-photos/nepal.json (credits in public/images/destinations/nepal/CREDITS.md).
import { BUSINESS, importantInfo, whyBook } from './shared';
import type { DestinationConfig } from './types';

// prayer-flag line: A string of prayer flags as seen across stupas and mountain passes, reduced to a plain pennant line with no script, symbols or figures on the flags. Drawn as a 
const MOTIF = `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="24" viewBox="0 0 60 24" fill="none" stroke="#1E5F94" stroke-opacity=".18" stroke-width="1" stroke-linejoin="round"><path d="M0 5Q30 13 60 5"/><path d="M8 6.6l3 9 3-8.4M24 8.6v8h7v-7.7M43 8.4l3 9 3-9.6"/></svg>`;

export const nepal: DestinationConfig = {
  slug: 'nepal',
  name: 'Nepal',
  catalogCountry: 'Nepal',
  region: 'South Asia',
  heading: { accentWords: 'tours & trips', year: '2026–27' },
  heroIntro: 'Sunrise over the Annapurnas, boating on Pokhara’s Phewa Lake, and the temple squares and hilltop stupas of the Kathmandu Valley, planned by Nepal specialists and fully customisable.',
  packagePhotos: { 'nepal-kathmandu-pokhara': ['mosaic-2', 'mosaic-1', 'mosaic-3'] },
  searchWords: ['Kathmandu', 'Pokhara', 'Pilgrimage', 'Adventure', 'Kathmandu + Pokhara'],
  askExample: 'e.g. Can we add two nights in Chitwan and travel in late October?',
  hero: { image: 'hero', mobileImage: 'hero-mobile' },
  bestTime: 'Oct – Apr',
  currency: 'Nepalese Rupee (रु)',
  ...BUSINESS,
  places: {
    Kathmandu: { blurb: 'Nepal’s capital, in a valley of seven UNESCO-listed sites, including the hilltop Swayambhunath stupa, Boudhanath, Pashupatinath and the Durbar Squares of Kathmandu and Patan.', image: 'mosaic-1' },
    Pokhara: { blurb: 'A lakeside city about 200 km west of Kathmandu, on Phewa Lake, with Machapuchare and the Annapurnas on the skyline, sunrise at Sarangkot and paragliding.', image: 'mosaic-2' },
    Bhaktapur: { blurb: 'A Kathmandu Valley city about 13 km from the capital, with a UNESCO-listed Durbar Square, the five-roofed Nyatapola temple (1702) and its buffalo-milk yoghurt, juju dhau.' },
    Nagarkot: { blurb: 'A hill village on the eastern rim of the Kathmandu Valley, about 32 km from Kathmandu, known for Himalayan sunrise views that reach Everest on clear days.' },
    Chitwan: { blurb: 'A UNESCO-listed national park in the southern lowlands, home to one-horned rhinoceros and Bengal tigers, with jungle safaris, canoe rides and Tharu village visits from Sauraha.' },
    Lumbini: { blurb: 'The Buddha’s birthplace in Buddhist tradition and a UNESCO World Heritage Site, with the Ashoka Pillar, the Maya Devi Temple and monasteries built by Buddhist communities from many countries.' },
  },
  mapCities: ['Kathmandu', 'Pokhara', 'Bhaktapur', 'Nagarkot', 'Chitwan', 'Lumbini'],
  discover: {
    intro: [
      'Nepal lies along the central Himalaya between India and Tibet, rising from the jungles and plains of the southern Terai to eight of the world’s ten highest mountains, with the old temple towns of the Kathmandu Valley and the lakes of Pokhara in between.',
      'Most first trips start in Kathmandu, where the valley’s seven UNESCO-listed sites include the hilltop Swayambhunath stupa and the Durbar Squares of Kathmandu, Patan and Bhaktapur. Pokhara, about 200 km west, sits on Phewa Lake beneath Machapuchare and the Annapurna range, with boat rides, sunrise at Sarangkot and paragliding. Chitwan’s national park and Lumbini, the Buddha’s birthplace, are easy additions.',
      'Every AsiaTripKart package is built by our Nepal specialists and can be changed: swap a hotel, add a night, go private, or time your trip for Dashain in September or October, or Tihar, the festival of lights, in October or November.',
    ],
    mosaic: [
      { image: 'mosaic-1', label: 'Swayambhunath, Kathmandu' },
      { image: 'mosaic-2', label: 'Phewa Lake, Pokhara' },
      { image: 'mosaic-3', label: 'Patan Durbar Square' },
    ],
  },
  bestTimeByMonth: [
    { month: 'Jan', level: 'good', temp: '19°', note: 'Dry, sunny; cold mornings' },
    { month: 'Feb', level: 'good', temp: '22°', note: 'Dry, clear and mild' },
    { month: 'Mar', level: 'peak', temp: '26°', note: 'Spring; Holi, rhododendrons' },
    { month: 'Apr', level: 'peak', temp: '29°', note: 'Warm, mostly dry spring' },
    { month: 'May', level: 'good', temp: '29°', note: 'Hot; pre-monsoon showers' },
    { month: 'Jun', level: 'rainy', temp: '30°', note: 'Monsoon begins' },
    { month: 'Jul', level: 'rainy', temp: '29°', note: 'Wettest month' },
    { month: 'Aug', level: 'rainy', temp: '29°', note: 'Heavy rain, cloudy peaks' },
    { month: 'Sep', level: 'rainy', temp: '29°', note: 'Last month of the monsoon' },
    { month: 'Oct', level: 'peak', temp: '27°', note: 'Clearest skies; Dashain' },
    { month: 'Nov', level: 'peak', temp: '24°', note: 'Clear views; Tihar lights' },
    { month: 'Dec', level: 'good', temp: '20°', note: 'Dry and clear; cold nights' },
  ],
  bestTimeTips: [
    { title: 'Oct – Nov: clearest skies', body: 'Nepal’s tourism board says the clearest skies come after the monsoon, in October and November, when the Annapurnas stand out sharply above Pokhara. Dashain and Tihar fall in this season, so book early.' },
    { title: 'Dec – Apr: dry and mild', body: 'Winter days in Kathmandu and Pokhara are dry and sunny, with highs around 19–22°C and cold mornings. From March, spring brings warmer days and rhododendrons in flower on the hills.' },
    { title: 'May – Sep: showers and monsoon', body: 'Showers build in May, and about 80% of Nepal’s rain falls from June to September; Pokhara gets more than twice as much as Kathmandu. Expect wet days, cloudier mountain views and green, quieter valleys.' },
  ],
  whyBook: whyBook('Nepal’s valleys, mountains and seasons'),
  faq: [
    { q: 'Do Indian passport holders need a visa for Nepal?', a: 'Nepal’s entry rules for Indian travellers change from time to time, so we don’t publish a fixed rule here. Our visa desk confirms the current requirement and the documents you need for your dates when you enquire.' },
    { q: 'What is the best time to visit Nepal?', a: 'October and November are the most popular months: the monsoon has passed and the skies are at their clearest, with the best views of the Annapurnas from Pokhara. December to February is dry with cold mornings, March and April bring warm spring days, and June to September is the monsoon, when most of the year’s rain falls.' },
    { q: 'How much does a Nepal trip cost from India?', a: 'Our Nepal packages start from {minPrice} per person on twin sharing for hotels, transfers and sightseeing. Flights are optional and quoted separately, so you can use your own or ask us to add them.' },
    { q: 'What is included in a Nepal package?', a: 'Each package lists exactly what it covers: hotels with breakfast, airport and inter-city transfers, the sightseeing in the itinerary and, where marked, meals or a tour manager. Flights, personal expenses and tips are not included unless stated.' },
    { q: 'Can I change the hotels or add nights?', a: 'Yes. Every package can be customised: change hotel category, add or remove nights, switch to private transfers or add places like Chitwan, Lumbini, Bhaktapur or Nagarkot.' },
  ],
  importantInfo: importantInfo('Dashain, Tihar, Christmas, New Year'),
  seasonalBanners: [],
  styles: ['adventure', 'pilgrimage', 'budget', 'family', 'honeymoon', 'customisable'],
  buildYourOwnImage: 'mosaic-3',
  callbackImage: 'mosaic-2',
  accent: {
    color: '#1E5F94',
    onDark: '#8EC9F0',
    motif: { name: 'prayer-flag line', svg: MOTIF, size: 24 },
  },
  // "Himalaya blue + sunlight": the clear blue of the mountain sky in the cover photo (public/nepal.jpg) with warm
  // sunlight gold: the standard page recoloured (theme.layout 'standard': same sections, same order, same sizes), the
  // cover bar and facts strip included. It takes over from the accent above (the theme redefines --dest-accent and turns
  // the heading motif off, theme.ts). Contrast (WCAG 2.1): white on #1F64A8 6.09:1, on #15487A 9.38:1; #1F64A8 on the
  // page #FBFDFF 5.98:1, on the tint 5.50:1; gold on #1F64A8 4.51:1, on #15487A 6.94:1; #2A1E08 on the gold 12.07:1.
  // Gold is never text on the pale page. Text #14233A 15.47:1, muted #576579 5.81:1.
  theme: {
    primary: '#1F64A8', primaryDark: '#15487A', accent: '#FFD98A', accentInk: '#2A1E08', tint: '#EDF4FC', tintLine: '#CDDFF3', onPrimary: '#FFFFFF',
    pageBg: '#FBFDFF', ink: '#14233A', muted: '#576579', line: '#E0E8F2', layout: 'standard', cover: true,
    // The facts strip's labels in the primary and its border in the tint line; the "new trips" box's dashed border in
    // the tint line; the short line before eyebrows in the primary.
    factsInPrimary: true,
    emptyInTintLine: true,
    kickerLinePrimary: true,
    // Headings (the cover title, section and block headings) in Mukta, 600, upright, -0.005em.
    headingFont: 'mukta',
  },
  seo: {
    title: 'Nepal Tour Packages 2026–27: Kathmandu, Pokhara, Chitwan & More',
    description: 'Plan a Nepal trip from India: Kathmandu’s temple squares and stupas, and Pokhara’s Phewa Lake beneath the Annapurnas, in packages our specialists customise.',
    ogTitle: 'Nepal tours & trips 2026–27',
    ogDescription: 'Kathmandu’s heritage squares and Pokhara’s lake and mountains, planned by Nepal specialists and fully customisable.',
  },
  analytics: { page: 'nepal', callbackKey: 'atk:nepal-callback' },
};
