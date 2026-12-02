// Bali. Packages, counts and prices come from the catalogue (lib/content.ts, country "Bali Indonesia"); nothing here is a
// price or a count. Facts and their sources (research notes, 2026-11-18):
// - bestTime:
//   https://www.roughguides.com/indonesia/when-to-go/ (Bali: “dry season, which runs from April to September”; wet season October to March; peak season July–August; shoulder April–June and September–November)
//   https://www.lonelyplanet.com/articles/best-time-to-visit-bali (dry season April–September; shoulder months April–June and September–October bring mostly dry weather and smaller crowds; low season cheapest) — page returns 403 to fetchers, content seen via search snippets
//   https://en.wikipedia.org/wiki/Denpasar (climate table, Ngurah Rai airport 1991–2020: rainfall Apr 114.5, May 72.8, Jun 50.8, Jul 29.7, Aug 16.1, Sep 40.7, Oct 67.9 mm vs Nov 149.4 – Jan 388.4 mm; this is why October is included in the ‘Apr – Oct’ range)
// - currency:
//   https://en.wikipedia.org/wiki/Indonesian_rupiah (symbol Rp, ISO IDR, issued by Bank Indonesia)
// - bestTimeByMonth:
//   https://en.wikipedia.org/wiki/Denpasar (climate table, Denpasar / Ngurah Rai International Airport, 1991–2020 normals, source Starlings Roost Weather): temp column = mean daily maximum for south Bali (Seminyak/Kuta area), rounded half up: Jan 30.9, Feb 30.9, Mar 31.0, Apr 31.0, May 30.5, Jun 29.8, Jul 29.0, Aug 29.1, Sep 30.0, Oct 31.0, Nov 31.6 (hottest), Dec 30.8 °C. Rainfall: Jan wettest (388.4 mm), Aug driest (16.1 mm). Ubud, inland and higher, is a few degrees cooler; no official normals found for it.
//   https://en.wikipedia.org/wiki/Denpasar (climate text: west monsoon brings heavy rain December–March, rain mostly at night and clears quickly)
//   https://www.roughguides.com/indonesia/when-to-go/ (peak season July–August; June good for the Bali Arts Festival; December festive Christmas/New Year atmosphere)
//   https://www.antaranews.com/berita/5748023/daftar-libur-nasional-2027-dan-cuti-bersama-total-26-hari and https://www.timeanddate.com/holidays/indonesia/2027 (Nyepi, Saka New Year 1949: Monday 8 March 2027, per the government’s joint ministerial decree of 15 September 2026)
//   https://www.nowbali.co.id/bali-arts-festival/ and https://lovebali.baliprov.go.id/event/detail/1780621744159/bali-arts-festival-(pesta-kesenian-bali) (2026 edition 13 June – 11 July)
// - bestTimeTips:
//   https://www.roughguides.com/indonesia/when-to-go/
//   https://www.lonelyplanet.com/articles/best-time-to-visit-bali (search snippet: low season is the cheapest time)
//   https://en.wikipedia.org/wiki/Denpasar (rain mostly at night; low humidity June–September)
//   https://en.wikipedia.org/wiki/Nyepi (island-wide closure, airport closed for the day)
//   https://www.timeanddate.com/holidays/indonesia/2027 (8 March 2027)
// - faq:
//   Best-time answer: https://www.roughguides.com/indonesia/when-to-go/, https://en.wikipedia.org/wiki/Denpasar, https://en.wikipedia.org/wiki/Nyepi
//   Visa answer deliberately states no rule (Thailand pattern). Cost answer uses {minPrice} only.
//   Customise answer: https://en.wikipedia.org/wiki/Uluwatu_Temple (daily Kecak), https://www.lonelyplanet.com/articles/best-hikes-in-bali (Batur sunrise trek), https://en.wikipedia.org/wiki/Nusa_Dua
// - mapCities:
//   https://en.wikipedia.org/wiki/Ubud_Palace (Ubud pin = Ubud Palace / Puri Saren Agung, town centre: 8.5068°S, 115.2626°E)
//   https://en.wikipedia.org/wiki/Seminyak (8.683°S, 115.167°E)
//   https://en.wikipedia.org/wiki/Tanah_Lot (-8.62107, 115.08716)
//   https://en.wikipedia.org/wiki/Uluwatu_Temple (8.82889°S, 115.08528°E)
//   https://en.wikipedia.org/wiki/Nusa_Dua (8°48′09″S 115°13′39″E = -8.8025, 115.2275)
//   https://en.wikipedia.org/wiki/Mount_Batur (8°14′20″S 115°22′39″E = -8.2389, 115.3775)
// - places:
//   https://en.wikipedia.org/wiki/Ubud (Gianyar Regency; promoted as an arts and culture centre; Ubud Palace dance performances; Sacred Monkey Forest Sanctuary; yoga as part of the tourism economy)
//   https://en.wikipedia.org/wiki/Ubud_Palace (main pavilion hosts dance shows at night)
//   https://en.wikipedia.org/wiki/Tegallalang (terraced rice fields, around 10 km north of Ubud)
//   https://www.lonelyplanet.com/articles/top-things-to-do-in-ubud (Yoga Barn, Campuhan Ridge, Monkey Forest)
//   https://en.wikipedia.org/wiki/Seminyak (just north of Kuta and Legian; high-end shops and fine dining)
//   https://www.indonesia.travel/us/en/destination/bali-nusa-tenggara/bali/seminyak-the-truly-best-experiences-on-the-enchanting-island-of-bali and https://www.indonesia.travel/gb/en/travel-ideas/adventure/these-5-beach-clubs-in-seminyak-will-enhance-your-tropical-bali-experience (Seminyak and Petitenget beaches for sunset; beach clubs; boutiques)
//   https://en.wikipedia.org/wiki/Tanah_Lot (sea temple on a large offshore rock, accessible on foot only at low tide, ~20 km north-west of Denpasar)
//   https://en.wikipedia.org/wiki/Uluwatu_Temple (70 m cliff; Kecak daily at 6 pm on the cliff side at sunset; macaques snatch flip-flops, cameras and sunglasses)
//   https://en.wikipedia.org/wiki/Nusa_Dua (enclave of large five-star resorts, 20+ resorts, security checkpoints; Geger Beach calm sea)
//   https://en.wikipedia.org/wiki/Mount_Batur (1,717 m; Kintamani on the caldera ridge; caldera lake; UNESCO Global Geopark 2012)
//   https://www.lonelyplanet.com/articles/best-hikes-in-bali (Batur: most popular trek, start ~3 am to reach the summit by sunrise)
// - festivals:
//   https://en.wikipedia.org/wiki/Nyepi (Day of Silence; everyone indoors; airport closed all day; ogoh-ogoh parade and burning the evening before)
//   https://www.antaranews.com/berita/5748023/daftar-libur-nasional-2027-dan-cuti-bersama-total-26-hari and https://www.timeanddate.com/holidays/indonesia/2027 (Nyepi 8 March 2027). Note: Wikipedia’s Nyepi article lists 9 March 2027; the official 2027 decree and timeanddate both say 8 March, so 8 March is used.
//   https://en.wikipedia.org/wiki/Galungan (210-day Pawukon cycle; victory of dharma over adharma; penjor; Kuningan 10 days later; 2027 dates 13 Jan / 23 Jan and 11 Aug / 21 Aug)
//   https://www.nowbali.co.id/bali-arts-festival/ and https://lovebali.baliprov.go.id/event/detail/1780621744159/bali-arts-festival-(pesta-kesenian-bali) (Pesta Kesenian Bali, first held 1979, Taman Werdhi Budaya Art Centre, 2026 edition 13 June – 11 July)
// - discover:
//   https://en.wikipedia.org/wiki/Bali (volcanic island east of Java; Hindu majority)
//   https://en.wikipedia.org/wiki/Ubud
//   https://en.wikipedia.org/wiki/Tegallalang
//   https://en.wikipedia.org/wiki/Seminyak
//   https://en.wikipedia.org/wiki/Uluwatu_Temple
//   https://en.wikipedia.org/wiki/Mount_Batur
//   https://en.wikipedia.org/wiki/Nyepi
//   https://www.nowbali.co.id/bali-arts-festival/
// - accent:
//   Contrast computed locally with the WCAG 2.1 relative-luminance formula.
// Accent: The red-brown of Bali’s brick temple gates and terracotta roof tiles (seen on Uluwatu’s clifftop pavilions in the mosaic photo), with a soft frangipani-peach tint for dark backgrounds. Contrast: #AD4B2C on #FBF8F3 = 5.19:1; #F0A47F on #052943 = 7.35:1 (WCAG 2.1 relative-luminance formula).
// Photos: scripts/destination-photos/bali.json (credits in public/images/destinations/bali/CREDITS.md).
import { BUSINESS, importantInfo, whyBook } from './shared';
import type { DestinationConfig } from './types';

// batik kawung circles: Kawung is one of the oldest Indonesian batik patterns (Javanese in origin, now worn across Indonesia rather than specifically Balinese): four plump ovals set in
const MOTIF = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="#AD4B2C" stroke-opacity=".16" stroke-width="1"><ellipse cx="16" cy="8.5" rx="4.2" ry="6.5"/><ellipse cx="16" cy="23.5" rx="4.2" ry="6.5"/><ellipse cx="8.5" cy="16" rx="6.5" ry="4.2"/><ellipse cx="23.5" cy="16" rx="6.5" ry="4.2"/><circle cx="16" cy="16" r="1.2"/></svg>`;

export const bali: DestinationConfig = {
  slug: 'bali',
  name: 'Bali',
  catalogCountry: 'Bali Indonesia',
  jsonLdCountry: 'Indonesia',
  region: 'South-East Asia',
  heading: { accentWords: 'tours & trips', year: '2026–27' },
  heroIntro: 'Rice terraces and yoga retreats around Ubud, sunset beaches in Seminyak and sea temples like Tanah Lot and Uluwatu, planned by Bali specialists and fully customisable.',
  packagePhotos: { 'bali-ubud-seminyak-escape': ['mosaic-1', 'mosaic-2', 'mosaic-3'] },
  searchWords: ['Ubud', 'Seminyak', 'Honeymoon', 'Wellness', 'Ubud + Seminyak'],
  askExample: 'e.g. Can we add two nights in Uluwatu and travel in early July?',
  hero: { image: 'hero', mobileImage: 'hero-mobile' },
  bestTime: 'Apr – Oct',
  currency: 'Indonesian Rupiah (Rp)',
  ...BUSINESS,
  places: {
    Ubud: { blurb: 'Bali’s arts and culture centre in the hills: the royal palace and its evening dance shows, the Sacred Monkey Forest, yoga studios and the rice terraces of nearby Tegallalang.', image: 'mosaic-1' },
    Seminyak: { blurb: 'A stylish west-coast beach area just north of Kuta, known for boutiques, restaurants and beach clubs where people gather to watch the sun set over the ocean.', image: 'mosaic-2' },
    'Tanah Lot': { blurb: 'A Hindu sea temple on an offshore rock about 20 km north-west of Denpasar, reachable on foot only at low tide.', image: 'hero' },
    Uluwatu: { blurb: 'A clifftop temple 70 m above the sea at Bali’s southern tip, with a daily Kecak dance at sunset and macaques known for snatching sunglasses.', image: 'mosaic-3' },
    'Nusa Dua': { blurb: 'A gated enclave of large five-star resorts on Bali’s southern coast, with calm-water beaches close by.' },
    'Mount Batur': { blurb: 'An active volcano near Kintamani, inside a vast caldera with a crater lake; the pre-dawn trek to its 1,717 m summit is timed for sunrise.' },
  },
  mapCities: ['Ubud', 'Seminyak', 'Tanah Lot', 'Uluwatu', 'Nusa Dua', 'Mount Batur'],
  // The "Discover Bali" section is not shown (owner's request); its texts, places and photos below stay in the data.
  showDiscover: false,
  discover: {
    intro: [
      'Bali is a small volcanic island in Indonesia, just east of Java, and the country’s only Hindu-majority province, where temple ceremonies are part of daily life. Its green interior is lined with rice terraces and crater lakes, while the south has white-sand surf beaches and high sea cliffs.',
      'Most trips pair two bases. Ubud, inland, is Bali’s arts and culture centre, with palace dance shows, the Sacred Monkey Forest, yoga studios and the rice terraces of nearby Tegallalang. Seminyak, on the west coast north of Kuta, has boutiques, restaurants and beach clubs that fill up for sunset. Day trips reach Tanah Lot, Uluwatu’s clifftop temple and a pre-dawn trek up Mount Batur.',
      'Every AsiaTripKart package is built by our Bali specialists and can be changed: swap a villa, add a night, go private, or time your trip for the Bali Arts Festival in June and July. On Nyepi, in March, the whole island, airport included, closes for a day.',
    ],
    mosaic: [
      { image: 'mosaic-1', label: 'Rice terraces, Ubud' },
      { image: 'mosaic-2', label: 'Seminyak Beach' },
      { image: 'mosaic-3', label: 'Uluwatu' },
    ],
  },
  bestTimeByMonth: [
    { month: 'Jan', level: 'rainy', temp: '31°', note: 'Wettest month; short storms' },
    { month: 'Feb', level: 'rainy', temp: '31°', note: 'Wet; low-season prices' },
    { month: 'Mar', level: 'rainy', temp: '31°', note: 'Nyepi: island shuts a day' },
    { month: 'Apr', level: 'good', temp: '31°', note: 'Rains ease; green and quiet' },
    { month: 'May', level: 'peak', temp: '31°', note: 'Dry, sunny shoulder month' },
    { month: 'Jun', level: 'peak', temp: '30°', note: 'Dry; Bali Arts Festival' },
    { month: 'Jul', level: 'peak', temp: '29°', note: 'Peak season: book early' },
    { month: 'Aug', level: 'peak', temp: '29°', note: 'Driest month; busy' },
    { month: 'Sep', level: 'peak', temp: '30°', note: 'Dry, fewer crowds' },
    { month: 'Oct', level: 'good', temp: '31°', note: 'Mostly dry, quieter' },
    { month: 'Nov', level: 'rainy', temp: '32°', note: 'Hottest; rains begin' },
    { month: 'Dec', level: 'rainy', temp: '31°', note: 'Wet season; festive year end' },
  ],
  bestTimeTips: [
    { title: 'May – Sep: dry season', body: 'Sunny, less humid days and the most reliable weather for beaches, temples and the Mount Batur sunrise trek. July and August are the busiest months, so book villas early.' },
    { title: 'Apr & Oct: shoulder months', body: 'Mostly dry, still green after the rains and quieter than mid-year, a good balance for honeymoons and wellness stays in Ubud.' },
    { title: 'Nov – Mar: wet season', body: 'Heavy but usually short downpours, often at night, lush rice fields and the lowest prices. On Nyepi (8 March 2027) the whole island, airport included, closes for 24 hours.' },
  ],
  whyBook: whyBook('Bali’s villages, beaches and seasons'),
  faq: [
    { q: 'Do Indian passport holders need a visa for Bali?', a: 'Indonesia’s entry rules for Indian travellers change from time to time, so we don’t publish a fixed rule here. Our visa desk confirms the current requirement for your dates when you enquire, and packages marked “Visa” include the paperwork.' },
    { q: 'What is the best time to visit Bali?', a: 'April to October is the drier half of the year: May to September is the sunniest, and July and August the busiest. November to March is the wet season, with heavy but usually short showers, green rice fields and lower prices. On Nyepi, in March, the whole island and its airport close for a day.' },
    { q: 'How much does a Bali trip cost from India?', a: 'Our Bali packages start from {minPrice} per person on twin sharing for hotels, transfers and sightseeing. Flights are optional and quoted separately, so you can use your own or ask us to add them.' },
    { q: 'What is included in a Bali package?', a: 'Each package lists exactly what it covers: hotels or villas with breakfast, airport and inter-town transfers, the sightseeing in the itinerary and, where marked, meals, visa assistance or a tour manager. Flights, personal expenses and tips are not included unless stated.' },
    { q: 'Can I change the hotels or add nights?', a: 'Yes. Every package can be customised: change hotel category, add or remove nights, switch to private transfers, or add experiences like a Mount Batur sunrise trek, the Kecak dance at Uluwatu or a few nights in Nusa Dua.' },
  ],
  importantInfo: importantInfo('Christmas, New Year, July–August'),
  seasonalBanners: [],
  styles: ['honeymoon', 'wellness', 'family', 'luxury', 'customisable', 'budget'],
  buildYourOwnImage: 'mosaic-3',
  callbackImage: 'mosaic-2',
  accent: {
    color: '#AD4B2C',
    onDark: '#F0A47F',
    motif: { name: 'batik kawung circles', svg: MOTIF, size: 32 },
    effect: 'petals',
  },
  // "Misty mountain green + peach": the grey-green of the hill behind Pura Ulun Danu Beratan in the sunrise cover photo
  // (public/balii.jpg) with the peach of the sunrise: the standard page recoloured (theme.layout 'standard': same
  // sections, same order, same sizes), the cover's block and the facts strip included (the cover's own name, small line
  // and rule keep their cream and sunrise colours, covers.json). Contrast (WCAG 2.1): white on #4E6154 6.64:1, on
  // #37463B 9.99:1; #4E6154 on white 6.64:1, on the page #FCFDFC 6.51:1, on the tint 5.98:1; #33221A on the peach
  // #F6C9A0 9.95:1. The peach is under 4.5:1 as text on #4E6154 (4.36:1), so text on the coloured blocks (highlight
  // words, small labels, ticks) uses the lighter peach #F9D9BC (4.96:1, theme.highlight); the phones' title keeps the
  // peach (34px: large text). Peach is never text on white or the pale page. Text #1D2620 15.25:1, muted #5E6861 5.68:1.
  // Was "Lake Beratan" (kept on purpose, owner's request): primary #14596B, primaryDark #0D3F4D, accent marigold
  // #F4B63F, accentInk #1C2A2E, tint #EEF6F7, tintLine #CDE2E6, pageBg #FBFDFD, ink #17282D, muted #586A70, line #E1EAEC,
  // headings in Philosopher 700 with italic accent words. A theme also turns the heading motif off (theme.ts), so the
  // kawung circles above no longer show.
  theme: {
    primary: '#4E6154', primaryDark: '#37463B', accent: '#F6C9A0', accentInk: '#33221A', tint: '#F0F4F1', tintLine: '#D5DFD8', onPrimary: '#FFFFFF',
    pageBg: '#FCFDFC', ink: '#1D2620', muted: '#5E6861', line: '#E4EAE6', layout: 'standard', cover: true,
    // The facts strip's labels and icons in the primary and its border in the tint line; the short line before eyebrows
    // in the primary; the no-results box in the tint line.
    factsInPrimary: true,
    kickerLinePrimary: true,
    emptyInTintLine: true,
    // Highlight words, small labels and ticks on the coloured blocks in the lighter peach.
    highlight: '#F9D9BC',
    // Headings (section and block headings) in the site's Poppins, 600, upright, letter-spacing 0, about 8% smaller;
    // the cover's name keeps Philosopher 700 (covers.json low.sky). Was Philosopher 700 with italic accent words.
    headingFont: 'poppins',
  },
  seo: {
    title: 'Bali Tour Packages 2026–27: Ubud, Seminyak, Uluwatu & More',
    description: 'Plan a Bali trip from India: rice terraces and yoga in Ubud, sunsets on Seminyak’s beach and clifftop Uluwatu, in packages our specialists customise.',
    ogTitle: 'Bali tours & trips 2026–27',
    ogDescription: 'Ubud’s rice terraces and Seminyak’s beaches, planned by Bali specialists and fully customisable.',
  },
  analytics: { page: 'bali', callbackKey: 'atk:bali-callback' },
};
