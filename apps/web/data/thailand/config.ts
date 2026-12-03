// Thailand page settings and copy that are not tied to one package. Values marked TODO must be confirmed by the
// business before launch; the UI handles every one of them being missing.
import type { City, ImageKey, InfoSection, TripStyle } from './types';

export const THAILAND = {
  name: 'Thailand',
  region: 'South-East Asia',
  /** Shown in the facts strip and FAQ. */
  bestTime: 'Nov – Apr',
  currency: 'Thai Baht (฿)',
  /**
   * Visa rule for Indian passport holders. TODO: set from the visa desk / CMS. Left null on purpose: rules change, so
   * the page never hard-codes one. While null, the facts strip says "Ask our visa desk" and the FAQ points there.
   */
  visaForIndians: null as string | null,
  /** When the sales team replies to enquiries. TODO: confirm the real hours. */
  enquiryHours: { from: '09:00', to: '21:00', tz: 'IST' },
  /** GST on the package price, used by the price calculator. TCS is shown as a note only. TODO: confirm with finance. */
  gstRate: 0.05,
  /** Whether online booking exists. Without it the calculator offers "Get this exact quote" instead of "Book now". */
  bookingEnabled: false,
  /** Loyalty programme. Without one, no reward points are shown. */
  loyalty: null as null | { pointsPerRupee: number; name: string },
} as const;

/** Thailand's trip styles, in chip order (also the quote form's options). */
export const STYLE_LABELS = {
  honeymoon: 'Honeymoon',
  family: 'Family',
  group: 'Group tours',
  customisable: 'Customisable',
  'island-hopping': 'Island hopping',
  budget: 'Budget friendly',
  luxury: 'Luxury',
  festival: 'Festivals',
} as const satisfies Partial<Record<TripStyle, string>>;

/** Short blurbs for the place-name popovers and the map tooltips. */
export const PLACES: Record<string, { blurb: string; image?: ImageKey }> = {
  Bangkok: { blurb: 'Thailand’s capital: royal palaces, riverside temples, rooftop bars and some of Asia’s best street food.', image: 'wat-arun' },
  Pattaya: { blurb: 'A lively beach city 2 hours from Bangkok, with island day trips to Koh Larn and a famous carved-wood temple.', image: 'pattaya-aerial' },
  Phuket: { blurb: 'Thailand’s largest island: Andaman beaches, the Big Buddha and colourful Sino-Portuguese old town.', image: 'phuket-big-buddha-coast' },
  Krabi: { blurb: 'Limestone cliffs, Railay’s boat-only beaches and the starting point for the 4-island tour.', image: 'railay-beach' },
  'Phi Phi': { blurb: 'Twin-bay island famous for Maya Bay, snorkelling coves and sunset viewpoints.', image: 'maya-bay-boats' },
  'Chiang Mai': { blurb: 'Northern Thailand’s cultural capital: 300 temples, night bazaars, cooler hills and ethical elephant sanctuaries.', image: 'doi-suthep' },
  'Koh Samui': { blurb: 'A palm-fringed Gulf island of quiet coves, pool villas and the Ang Thong Marine Park.', image: 'koh-samui-beach' },
  'Phang Nga Bay': { blurb: 'Hundreds of limestone towers rising from emerald water, including James Bond Island.', image: 'phang-nga-james-bond-island' },
  'Maya Bay': { blurb: 'The cliff-ringed bay on Phi Phi Leh; visits are timed and swimming is not allowed, to protect the reef.', image: 'maya-bay-beach' },
  'Grand Palace': { blurb: 'Bangkok’s royal complex and home of the Emerald Buddha. Shoulders and knees must be covered.', image: 'grand-palace' },
  'Railay Beach': { blurb: 'A Krabi peninsula reachable only by longtail boat, framed by climbing cliffs.', image: 'railay-beach' },
  'Doi Suthep': { blurb: 'Chiang Mai’s hilltop temple, reached by a 306-step naga staircase, with views over the city.', image: 'doi-suthep' },
};

/** Dots on the "Where you'll go" map (positions come from map.json). */
export const MAP_CITIES: City[] = ['Chiang Mai', 'Bangkok', 'Pattaya', 'Koh Samui', 'Krabi', 'Phi Phi', 'Phuket'];

export const DISCOVER = {
  intro: [
    'Thailand packs a remarkable amount into one short flight from India: gilded temples and river life in Bangkok, the limestone islands of the Andaman Sea, misty northern hills around Chiang Mai and some of the friendliest hospitality in Asia.',
    'Most first trips pair Bangkok with a beach: Pattaya for an easy, family-friendly break, or Phuket and Krabi for island hopping to Phi Phi and Phang Nga Bay. Honeymooners head for pool villas on Phuket, Krabi or Koh Samui, while culture lovers add Chiang Mai’s temples, night markets and ethical elephant sanctuaries.',
    'Every AsiaTripKart package is built by our Thailand specialists and can be changed: swap a hotel, add a night, go private, or time your trip for Songkran in April or Loy Krathong in November.',
  ],
  mosaic: [
    { image: 'maya-bay-boats', label: 'Phi Phi Islands' },
    { image: 'grand-palace', label: 'Grand Palace, Bangkok' },
    { image: 'doi-suthep', label: 'Chiang Mai' },
  ] as { image: ImageKey; label: string }[],
};

/** 12-month guide. crowd: peak (dry & busy), good (hot or shoulder), rainy (monsoon on the Andaman side). */
export const BEST_TIME: { month: string; level: 'peak' | 'good' | 'rainy'; temp: string; note: string }[] = [
  { month: 'Jan', level: 'peak', temp: '32°', note: 'Dry, sunny, cooler nights' },
  { month: 'Feb', level: 'peak', temp: '33°', note: 'Dry and clear seas' },
  { month: 'Mar', level: 'good', temp: '34°', note: 'Hot, calm Andaman sea' },
  { month: 'Apr', level: 'good', temp: '35°', note: 'Hottest; Songkran 13–15 Apr' },
  { month: 'May', level: 'rainy', temp: '34°', note: 'Showers start, low prices' },
  { month: 'Jun', level: 'rainy', temp: '33°', note: 'Short afternoon showers' },
  { month: 'Jul', level: 'rainy', temp: '32°', note: 'Green season deals' },
  { month: 'Aug', level: 'rainy', temp: '32°', note: 'Samui is drier than Phuket' },
  { month: 'Sep', level: 'rainy', temp: '32°', note: 'Wettest on the Andaman side' },
  { month: 'Oct', level: 'good', temp: '32°', note: 'Rains ease in the north' },
  { month: 'Nov', level: 'peak', temp: '31°', note: 'Loy Krathong; season starts' },
  { month: 'Dec', level: 'peak', temp: '31°', note: 'Peak: book early for Christmas' },
];

export const BEST_TIME_TIPS = [
  { title: 'Nov – Feb: peak season', body: 'Dry, sunny and least humid across the country. Prices and crowds are highest around Christmas and New Year, so book 8–10 weeks ahead.' },
  { title: 'Mar – May: hot and festive', body: 'Very hot in Bangkok and the north, calm seas in the south. Songkran (13–15 April) turns the country into a water fight.' },
  { title: 'Jun – Oct: green season', body: 'Short tropical showers, lush scenery and the best hotel prices. Koh Samui on the Gulf side stays drier than Phuket until October.' },
];

/** Trust cards. Only claims the site already makes (lib/content.ts valueProps). */
export const WHY_BOOK = [
  { icon: 'headset', title: '24×7 on-trip support', body: 'A real person on WhatsApp or phone, in your time zone, for the whole trip.' },
  { icon: 'map', title: 'Local experts', body: 'Trips planned by specialists who know Thailand’s islands, cities and seasons first-hand.' },
  { icon: 'receipt', title: 'No hidden costs', body: 'Taxes, transfers and entry fees are shown up front, not at checkout.' },
  { icon: 'wallet', title: 'Flexible payments', body: 'Pay 25% to book, then the rest in instalments or no-cost EMI.' },
] as const;

/** Listing-page FAQ (also output as FAQPage JSON-LD). `{minPrice}` is replaced with the lowest package price. */
export const LISTING_FAQ: { q: string; a: string }[] = [
  {
    q: 'Do Indian passport holders need a visa for Thailand?',
    a: 'Thailand’s entry rules for Indian travellers change from time to time, so we don’t publish a fixed rule here. Our visa desk confirms the current requirement for your dates when you enquire, and packages marked “Visa” include the paperwork.',
  },
  { q: 'What is the best time to visit Thailand?', a: 'November to April is the most popular time: dry and sunny across the country. March to May is hot but great for the islands, and June to October is the green season with short showers and lower prices (Koh Samui stays drier until October).' },
  { q: 'How much does a Thailand trip cost from India?', a: 'Our Thailand packages start from {minPrice} per person on twin sharing for hotels, transfers and sightseeing. Flights are optional and quoted separately, so you can use your own or ask us to add them.' },
  { q: 'What is included in a Thailand package?', a: 'Each package lists exactly what it covers: hotels with breakfast, airport and inter-city transfers, the sightseeing in the itinerary and, where marked, meals, visa assistance or a tour manager. Flights, personal expenses and tips are not included unless stated.' },
  { q: 'Can I change the hotels or add nights?', a: 'Yes. Every package can be customised: change hotel category, add or remove nights, switch to private transfers or add experiences like a Phi Phi private boat or a pool villa.' },
];

/** Shared "Before you book" policies. TODO: replace with the business's actual terms before launch. */
export const IMPORTANT_INFO: InfoSection[] = [
  { title: 'Booking policy', items: ['Prices are per person on twin sharing unless stated, for the travel window shown.', 'A booking is confirmed once the deposit is received and hotels are reconfirmed in writing.', 'Hotel names are indicative; a similar category may be provided subject to availability.'] },
  { title: 'Cancellation policy', items: ['Cancellation charges depend on how close to departure you cancel and on hotel and airline rules.', 'Peak dates (Christmas, New Year, Songkran) and non-refundable rates may carry higher charges.', 'Your quote shows the exact cancellation schedule before you pay.'] },
  { title: 'Payment schedule', items: ['25% deposit to confirm, balance due 30 days before departure.', 'No-cost EMI is available on eligible credit cards.', 'GST applies to the package price; TCS is collected as per current rules and can be claimed back against income tax.'] },
  { title: 'Visa & documents', items: ['Passport valid for at least 6 months from the date of return, with 2 blank pages.', 'Visa requirements for Indian passport holders change from time to time; our visa desk confirms the current rule for your dates.', 'Carry printed hotel vouchers, return tickets and proof of funds as immigration may ask for them.'] },
  { title: 'Travel insurance', items: ['Travel insurance is strongly recommended and can be added to any package.', 'Make sure it covers medical treatment, water sports and trip cancellation.'] },
];

/** Seasonal banner inside the results. Hidden when today is outside every window. */
export const SEASONAL_BANNERS: { title: string; body: string; image: ImageKey; from: string; to: string; style?: TripStyle }[] = [
  { title: 'Loy Krathong in Chiang Mai', body: 'Float a krathong under the November full moon and see the lantern-lit north at its most magical.', image: 'loy-krathong', from: '2026-10-01', to: '2026-11-25', style: 'festival' },
  { title: 'Songkran in Bangkok & Chiang Mai', body: 'Join the world’s biggest water fight for Thai New Year, 13–15 April.', image: 'songkran', from: '2027-01-15', to: '2027-04-12', style: 'festival' },
];
