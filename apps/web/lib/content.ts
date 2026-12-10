// Sample content shaped like the /v1 API responses (see apps/api/openapi/openapi.yaml).
// Replaced by the generated api-client once the API's content and destination endpoints ship (backlog E3-6, E3-7).
// Prices here are whole rupees for readability; the API returns minor units.

export type NavLink = { label: string; href: string; flag?: string; badge?: 'new' | 'hot'; from?: number };
export type NavColumn = { heading: string; links: NavLink[] };
export type NavPromo =
  | { kind: 'card'; title: string; subtitle: string; photo: string; href: string; from: number }
  | { kind: 'carousel'; title: string; packageSlugs: string[] }
  | { kind: 'countdown'; title: string; subtitle: string; endsAt: string; href: string };
export type NavItem = { id: string; label: string; href: string; columns?: NavColumn[]; promo?: NavPromo };

/** Talk-to-an-expert action used by the header and homepage CTAs. */
export const WHATSAPP_HREF = 'https://wa.me/911800000000';

// OWNER: set the real Winter Sale end date here (ISO 8601 with the IST offset). It drives the homepage sale countdown
// and the header's Winter Sale promo. Once it has passed, the homepage sale hides its countdown instead of showing 00.
export const DEAL_ENDS_AT = '2026-11-15T23:59:59+05:30';

export const navigation: NavItem[] = [
  {
    id: 'destinations',
    label: 'Destinations',
    href: '/tour-packages',
    columns: [
      {
        heading: 'South-East Asia',
        links: [
          { label: 'Thailand', href: '/destinations/thailand', flag: '🇹🇭', badge: 'hot', from: 32999 },
          { label: 'Bali, Indonesia', href: '/tour-packages?q=Bali', flag: '🇮🇩', from: 38999 },
          { label: 'Vietnam', href: '/tour-packages?q=Vietnam', flag: '🇻🇳', badge: 'new', from: 44999 },
          { label: 'Singapore', href: '/tour-packages?q=Singapore', flag: '🇸🇬', from: 42999 },
          { label: 'Malaysia', href: '/tour-packages?q=Malaysia', flag: '🇲🇾', from: 34999 },
          { label: 'Cambodia', href: '/tour-packages?q=Cambodia', flag: '🇰🇭', from: 36999 },
        ],
      },
      {
        heading: 'South & East Asia',
        links: [
          { label: 'Maldives', href: '/tour-packages?q=Maldives', flag: '🇲🇻', badge: 'hot', from: 64999 },
          { label: 'Sri Lanka', href: '/tour-packages?q=Sri Lanka', flag: '🇱🇰', from: 39999 },
          { label: 'Nepal', href: '/tour-packages?q=Nepal', flag: '🇳🇵', from: 27999 },
          { label: 'Bhutan', href: '/tour-packages?q=Bhutan', flag: '🇧🇹', from: 58999 },
          { label: 'Japan', href: '/tour-packages?q=Japan', flag: '🇯🇵', badge: 'new', from: 124999 },
          { label: 'South Korea', href: '/tour-packages?q=Korea', flag: '🇰🇷', from: 98999 },
        ],
      },
      {
        heading: 'Central & West Asia',
        links: [
          { label: 'Dubai, UAE', href: '/tour-packages?q=Dubai', flag: '🇦🇪', from: 41999 },
          { label: 'Uzbekistan', href: '/tour-packages?q=Uzbekistan', flag: '🇺🇿', badge: 'new', from: 69999 },
          { label: 'Turkey', href: '/tour-packages?q=Turkey', flag: '🇹🇷', badge: 'hot', from: 89999 },
          // Removed from the menu (owner's request); their pages stay in the code:
          // { label: 'Georgia', href: '/tour-packages?q=Georgia', flag: '🇬🇪', from: 74999 },
          // { label: 'Jordan', href: '/tour-packages?q=Jordan', flag: '🇯🇴', from: 94999 },
          // { label: 'Kazakhstan', href: '/tour-packages?q=Kazakhstan', flag: '🇰🇿', from: 59999 },
        ],
      },
    ],
    promo: { kind: 'card', title: 'Trending this month', subtitle: 'Vietnam in 7 nights', photo: 'halong', href: '/tour-packages?q=Vietnam', from: 44999 },
  },
  {
    id: 'packages',
    label: 'Holidays',
    href: '/tour-packages',
    columns: [
      {
        heading: 'Long breaks · 7–15 nights',
        links: [
          { label: 'Grand Japan Circuit', href: '/tour-packages?q=Japan' },
          { label: 'Vietnam North to South', href: '/tour-packages?q=Vietnam' },
          { label: 'Silk Road Uzbekistan', href: '/tour-packages?q=Uzbekistan' },
          { label: 'Sri Lanka Complete', href: '/tour-packages?q=Sri Lanka' },
        ],
      },
      {
        heading: 'Short breaks · 3–6 nights',
        links: [
          { label: 'Dubai Getaway', href: '/tour-packages?q=Dubai' },
          { label: 'Phuket & Krabi', href: '/destinations/thailand' },
          { label: 'Singapore City Break', href: '/tour-packages?q=Singapore' },
          { label: 'Kathmandu & Pokhara', href: '/tour-packages?q=Nepal' },
        ],
      },
      {
        heading: 'By theme',
        links: [
          { label: 'Family holidays', href: '/tour-packages?theme=family' },
          { label: 'Luxury escapes', href: '/tour-packages?theme=luxury' },
          { label: 'Adventure', href: '/tour-packages?theme=adventure', badge: 'hot' },
          { label: 'Pilgrimage & spiritual', href: '/tour-packages?theme=pilgrimage' },
        ],
      },
    ],
    promo: { kind: 'carousel', title: 'Top picks', packageSlugs: ['japan-cherry-blossom-trail', 'bali-ubud-seminyak-escape', 'vietnam-hanoi-halong-hoian'] },
  },
  {
    id: 'honeymoon',
    label: 'Honeymoons',
    href: '/tour-packages?theme=honeymoon',
    columns: [
      {
        heading: 'Beach',
        links: [
          { label: 'Maldives', href: '/tour-packages?q=Maldives', flag: '🇲🇻', from: 64999 },
          { label: 'Bali', href: '/tour-packages?q=Bali', flag: '🇮🇩', from: 38999 },
          { label: 'Phuket & Krabi', href: '/destinations/thailand', flag: '🇹🇭', from: 32999 },
        ],
      },
      {
        heading: 'Mountains',
        links: [
          { label: 'Kashmir', href: '/tour-packages?q=Kashmir', flag: '🇮🇳', from: 24999 },
          { label: 'Bhutan', href: '/tour-packages?q=Bhutan', flag: '🇧🇹', from: 58999 },
          { label: 'Nepal', href: '/tour-packages?q=Nepal', flag: '🇳🇵', from: 27999 },
        ],
      },
      {
        heading: 'Luxury & cities',
        links: [
          { label: 'Dubai', href: '/tour-packages?q=Dubai', flag: '🇦🇪', from: 41999 },
          { label: 'Japan', href: '/tour-packages?q=Japan', flag: '🇯🇵', from: 124999 },
          { label: 'Singapore', href: '/tour-packages?q=Singapore', flag: '🇸🇬', from: 42999 },
        ],
      },
    ],
    promo: { kind: 'card', title: 'Honeymoon deal of the week', subtitle: 'Maldives water villa, 4 nights', photo: 'maldives', href: '/tour-packages?q=Maldives', from: 89999 },
  },
  { id: 'things', label: 'Experiences', href: '/#things-to-do' },
  { id: 'stays', label: 'Stays', href: '/#stays' },
  {
    id: 'deals',
    label: 'Deals',
    href: '/#deals',
    columns: [
      { heading: 'Last-minute', links: [{ label: 'Departing in 30 days', href: '/#deals', badge: 'hot' }, { label: 'Weekend getaways', href: '/#deals' }] },
      { heading: 'Early-bird', links: [{ label: 'Book 90 days ahead, save 15%', href: '/#deals' }, { label: 'Cherry blossom 2027', href: '/#deals', badge: 'new' }] },
      { heading: 'By budget', links: [{ label: 'Under ₹50,000', href: '/tour-packages?max=50000' }, { label: 'Under ₹1 lakh', href: '/tour-packages?max=100000' }] },
    ],
    promo: { kind: 'countdown', title: 'Winter Sale', subtitle: 'Up to 30% off Asia packages', endsAt: DEAL_ENDS_AT, href: '/#deals' },
  },
];

export type Region = { slug: string; name: string; photo: string; countries: number; from: number };
export const regions: Region[] = [
  { slug: 'south-east-asia', name: 'South-East Asia', photo: 'r_sea', countries: 11, from: 29999 },
  { slug: 'south-asia', name: 'South Asia', photo: 'r_south', countries: 8, from: 18999 },
  { slug: 'east-asia', name: 'East Asia', photo: 'r_east', countries: 7, from: 74999 },
  { slug: 'central-asia', name: 'Central Asia', photo: 'r_central', countries: 5, from: 59999 },
  { slug: 'middle-east', name: 'Middle East', photo: 'r_west', countries: 18, from: 41999 },
  { slug: 'north-asia', name: 'North Asia', photo: 'r_north', countries: 1, from: 119999 },
];

export type Destination = { name: string; country: string; photo: string; from: number; packages: number; bestMonths: number[] };
export const destinations: Destination[] = [
  { name: 'Thailand', country: 'South-East Asia', photo: 'phiphi', from: 32999, packages: 148, bestMonths: [11, 12, 1, 2, 3] },
  { name: 'Bali', country: 'Indonesia', photo: 'bali', from: 38999, packages: 112, bestMonths: [4, 5, 6, 7, 8, 9] },
  { name: 'Vietnam', country: 'South-East Asia', photo: 'halong', from: 44999, packages: 86, bestMonths: [2, 3, 4, 10, 11] },
  { name: 'Japan', country: 'East Asia', photo: 'fuji', from: 124999, packages: 64, bestMonths: [3, 4, 10, 11] },
  { name: 'Maldives', country: 'South Asia', photo: 'maldives', from: 64999, packages: 95, bestMonths: [11, 12, 1, 2, 3, 4] },
  { name: 'Dubai', country: 'UAE', photo: 'dubai', from: 41999, packages: 130, bestMonths: [11, 12, 1, 2, 3] },
  { name: 'Singapore', country: 'South-East Asia', photo: 'singapore', from: 42999, packages: 77, bestMonths: [2, 3, 4, 7, 8] },
  { name: 'Sri Lanka', country: 'South Asia', photo: 'srilanka', from: 39999, packages: 58, bestMonths: [12, 1, 2, 3, 4] },
  { name: 'Bhutan', country: 'South Asia', photo: 'bhutan', from: 58999, packages: 31, bestMonths: [3, 4, 5, 10, 11] },
  { name: 'Georgia', country: 'Caucasus', photo: 'georgia', from: 74999, packages: 22, bestMonths: [5, 6, 9, 10] },
  { name: 'Uzbekistan', country: 'Central Asia', photo: 'uzbek', from: 69999, packages: 18, bestMonths: [4, 5, 9, 10] },
  { name: 'Kashmir', country: 'India', photo: 'kashmir', from: 24999, packages: 74, bestMonths: [4, 5, 6, 9, 10] },
  { name: 'Kerala', country: 'India', photo: 'kerala', from: 21999, packages: 69, bestMonths: [10, 11, 12, 1, 2, 3] },
  { name: 'Nepal', country: 'South Asia', photo: 'nepal', from: 27999, packages: 47, bestMonths: [10, 11, 3, 4] },
  { name: 'Jordan', country: 'Middle East', photo: 'jordan', from: 94999, packages: 15, bestMonths: [3, 4, 10, 11] },
  { name: 'South Korea', country: 'East Asia', photo: 'seoul', from: 98999, packages: 26, bestMonths: [4, 5, 9, 10] },
];

export type Inclusion = 'hotel' | 'meals' | 'transfers' | 'sightseeing' | 'flights';
export type Package = {
  slug: string;
  title: string;
  country: string;
  nights: number;
  route: Array<{ city: string; nights: number }>;
  photos: string[];
  inclusions: Inclusion[];
  rating: number;
  reviews: number;
  price: number;
  compareAt: number;
  themes: string[];
  /** Homepage filter group: beaches & islands, city breaks, mountains & culture. */
  type: 'beach' | 'city' | 'mountain';
  badge?: 'Best seller' | 'Trending';
  bookedThisWeek?: number;
};

/** Free-text package match shared by the hero search count and the listing page. */
export function matchesQuery(p: Package, q?: string) {
  const needle = q?.trim().toLowerCase();
  return (
    !needle ||
    p.country.toLowerCase().includes(needle) ||
    p.title.toLowerCase().includes(needle) ||
    p.route.some((r) => r.city.toLowerCase().includes(needle))
  );
}

export const packages: Package[] = [
  {
    slug: 'phuket-krabi-island-hopper', title: 'Thailand: Phuket & Krabi Island Hopper', country: 'Thailand', nights: 5, type: 'beach',
    route: [{ city: 'Phuket', nights: 3 }, { city: 'Krabi', nights: 2 }], photos: ['phiphi', 'krabi', 'act_bangkok'],
    inclusions: ['hotel', 'meals', 'transfers', 'sightseeing'], rating: 4.7, reviews: 1284, price: 32999, compareAt: 41999,
    themes: ['honeymoon', 'family', 'budget'], badge: 'Best seller', bookedThisWeek: 41,
  },
  {
    slug: 'bali-ubud-seminyak-escape', title: 'Bali: Ubud & Seminyak Escape', country: 'Bali Indonesia', nights: 6, type: 'beach',
    route: [{ city: 'Ubud', nights: 3 }, { city: 'Seminyak', nights: 3 }], photos: ['bali', 'act_nusa'],
    inclusions: ['hotel', 'meals', 'transfers', 'sightseeing', 'flights'], rating: 4.8, reviews: 962, price: 48999, compareAt: 58999,
    themes: ['honeymoon', 'wellness'], badge: 'Trending', bookedThisWeek: 27,
  },
  {
    slug: 'vietnam-hanoi-halong-hoian', title: 'Vietnam: Hanoi, Ha Long Bay & Hoi An', country: 'Vietnam', nights: 7, type: 'city',
    route: [{ city: 'Hanoi', nights: 2 }, { city: 'Ha Long', nights: 1 }, { city: 'Hoi An', nights: 4 }], photos: ['halong', 'hoian'],
    inclusions: ['hotel', 'meals', 'transfers', 'sightseeing'], rating: 4.8, reviews: 418, price: 54999, compareAt: 64999,
    themes: ['family', 'adventure'], bookedThisWeek: 19,
  },
  {
    slug: 'japan-cherry-blossom-trail', title: 'Japan Cherry Blossom Trail', country: 'Japan', nights: 8, type: 'city',
    route: [{ city: 'Tokyo', nights: 3 }, { city: 'Hakone', nights: 1 }, { city: 'Kyoto', nights: 3 }, { city: 'Osaka', nights: 1 }], photos: ['fuji', 'act_inari', 'r_east'],
    inclusions: ['hotel', 'meals', 'transfers', 'sightseeing'], rating: 4.9, reviews: 233, price: 164999, compareAt: 184999,
    themes: ['luxury', 'festival'], badge: 'Trending', bookedThisWeek: 12,
  },
  {
    slug: 'maldives-water-villa-retreat', title: 'Maldives Water Villa Retreat', country: 'Maldives', nights: 4, type: 'beach',
    route: [{ city: 'South Malé Atoll', nights: 4 }], photos: ['maldives'],
    inclusions: ['hotel', 'meals', 'transfers'], rating: 4.9, reviews: 541, price: 89999, compareAt: 109999,
    themes: ['honeymoon', 'luxury'], badge: 'Best seller', bookedThisWeek: 33,
  },
  {
    slug: 'dubai-city-desert-getaway', title: 'Dubai City & Desert Getaway', country: 'Dubai UAE', nights: 4, type: 'city',
    route: [{ city: 'Dubai', nights: 4 }], photos: ['dubai', 'act_desert'],
    inclusions: ['hotel', 'meals', 'transfers', 'sightseeing', 'flights'], rating: 4.6, reviews: 2210, price: 41999, compareAt: 49999,
    themes: ['family', 'luxury'], badge: 'Best seller', bookedThisWeek: 58,
  },
  {
    slug: 'sri-lanka-hill-country-coast', title: 'Sri Lanka: Hill Country & South Coast', country: 'Sri Lanka', nights: 6, type: 'mountain',
    route: [{ city: 'Kandy', nights: 2 }, { city: 'Ella', nights: 2 }, { city: 'Bentota', nights: 2 }], photos: ['srilanka'],
    inclusions: ['hotel', 'meals', 'transfers', 'sightseeing'], rating: 4.7, reviews: 307, price: 39999, compareAt: 46999,
    themes: ['family', 'wildlife'], bookedThisWeek: 14,
  },
  {
    slug: 'silk-road-samarkand-bukhara', title: 'Silk Road: Tashkent, Samarkand & Bukhara', country: 'Uzbekistan', nights: 7, type: 'mountain',
    route: [{ city: 'Tashkent', nights: 2 }, { city: 'Samarkand', nights: 3 }, { city: 'Bukhara', nights: 2 }], photos: ['r_central', 'uzbek'],
    inclusions: ['hotel', 'meals', 'transfers', 'sightseeing'], rating: 4.8, reviews: 96, price: 79999, compareAt: 92999,
    themes: ['adventure', 'luxury'], bookedThisWeek: 7,
  },
  {
    slug: 'kashmir-paradise-on-earth', title: 'Kashmir: Srinagar, Gulmarg & Pahalgam', country: 'Kashmir India', nights: 5, type: 'mountain',
    route: [{ city: 'Srinagar', nights: 2 }, { city: 'Gulmarg', nights: 1 }, { city: 'Pahalgam', nights: 2 }], photos: ['kashmir', 'plan'],
    inclusions: ['hotel', 'meals', 'transfers', 'sightseeing'], rating: 4.6, reviews: 1890, price: 24999, compareAt: 31999,
    themes: ['honeymoon', 'family'], bookedThisWeek: 46,
  },
  {
    slug: 'bhutan-happiness-trail', title: "Bhutan: Thimphu, Punakha & Tiger's Nest", country: 'Bhutan', nights: 6, type: 'mountain',
    route: [{ city: 'Thimphu', nights: 2 }, { city: 'Punakha', nights: 2 }, { city: 'Paro', nights: 2 }], photos: ['bhutan'],
    inclusions: ['hotel', 'meals', 'transfers', 'sightseeing'], rating: 4.9, reviews: 178, price: 68999, compareAt: 76999,
    themes: ['pilgrimage', 'adventure', 'wellness'], bookedThisWeek: 9,
  },
  {
    slug: 'nepal-kathmandu-pokhara', title: 'Nepal: Kathmandu & Pokhara', country: 'Nepal', nights: 5, type: 'mountain',
    route: [{ city: 'Kathmandu', nights: 2 }, { city: 'Pokhara', nights: 3 }], photos: ['nepal', 'r_south'],
    inclusions: ['hotel', 'meals', 'transfers', 'sightseeing'], rating: 4.6, reviews: 402, price: 27999, compareAt: 33999,
    themes: ['pilgrimage', 'adventure', 'budget'], bookedThisWeek: 16,
  },
  {
    slug: 'kerala-backwaters-hills', title: 'Kerala: Munnar, Thekkady & Backwaters', country: 'Kerala India', nights: 5, type: 'mountain',
    route: [{ city: 'Munnar', nights: 2 }, { city: 'Thekkady', nights: 1 }, { city: 'Alleppey', nights: 2 }], photos: ['kerala'],
    inclusions: ['hotel', 'meals', 'transfers', 'sightseeing'], rating: 4.7, reviews: 1120, price: 21999, compareAt: 26999,
    themes: ['family', 'wellness', 'honeymoon'], bookedThisWeek: 22,
  },
];

export const themes = [
  { slug: 'honeymoon', name: 'Honeymoon', icon: 'Heart' },
  { slug: 'family', name: 'Family', icon: 'Users' },
  { slug: 'adventure', name: 'Adventure', icon: 'Mountain' },
  { slug: 'luxury', name: 'Luxury', icon: 'Gem' },
  { slug: 'pilgrimage', name: 'Pilgrimage', icon: 'Landmark' },
  { slug: 'wellness', name: 'Wellness', icon: 'Flower2' },
  { slug: 'festival', name: 'Festivals', icon: 'PartyPopper' },
  { slug: 'wildlife', name: 'Wildlife', icon: 'Binoculars' },
  { slug: 'cruise', name: 'Cruises', icon: 'Ship' },
] as const;

export type Activity = {
  title: string; city: string; photo: string; duration: string; rating: number; reviews: number;
  price: number; instant: boolean; freeCancel: boolean;
};
export const activities: Activity[] = [
  { title: 'Desert safari with dune bashing & BBQ dinner', city: 'Dubai', photo: 'act_desert', duration: '6 hours', rating: 4.7, reviews: 8421, price: 2499, instant: true, freeCancel: true },
  { title: 'Gardens by the Bay: Flower Dome & Supertree Grove', city: 'Singapore', photo: 'act_gardens', duration: '3 hours', rating: 4.8, reviews: 5310, price: 1899, instant: true, freeCancel: false },
  { title: 'Fushimi Inari & Kyoto temples guided walk', city: 'Kyoto', photo: 'act_inari', duration: '5 hours', rating: 4.9, reviews: 1204, price: 4299, instant: false, freeCancel: true },
  { title: 'Nusa Penida west coast day trip by speedboat', city: 'Bali', photo: 'act_nusa', duration: '10 hours', rating: 4.6, reviews: 3077, price: 3199, instant: true, freeCancel: true },
  { title: 'Grand Palace & Wat Pho morning tour', city: 'Bangkok', photo: 'act_bangkok', duration: '4 hours', rating: 4.7, reviews: 2648, price: 1599, instant: true, freeCancel: true },
  { title: 'Seoul by night: N Seoul Tower & Myeongdong', city: 'Seoul', photo: 'act_seoul', duration: '4 hours', rating: 4.6, reviews: 912, price: 3499, instant: true, freeCancel: true },
];

export const valueProps = [
  { icon: 'MapPinned', title: 'Local experts', body: 'Trips planned by specialists who live in the destinations they design.' },
  { icon: 'BadgeIndianRupee', title: 'Best-price promise', body: 'Find the same trip cheaper within 24 hours and we will match it.' },
  { icon: 'ReceiptText', title: 'No hidden costs', body: 'Taxes, transfers and entry fees are shown up front, not at checkout.' },
  { icon: 'Headset', title: '24×7 on-trip support', body: 'A real person on WhatsApp or phone, in your time zone, the whole trip.' },
  { icon: 'WalletCards', title: 'Flexible payments', body: 'Pay 25% to book, then the rest in instalments or no-cost EMI.' },
  { icon: 'ShieldCheck', title: 'Secure & licensed', body: 'Bank-grade payments, verified suppliers and full financial protection.' },
] as const;

// Sample reviews for layout only; replaced by verified traveller reviews (Review model) before launch.
export const reviews = [
  { name: 'Aditi R.', trip: 'Bali: Ubud & Seminyak Escape', rating: 5, photo: 'bali', body: 'Every transfer was on time and the Ubud villa was even better than the photos. The team re-planned our Nusa Penida day when the sea was rough.' },
  { name: 'Karan & Mehak', trip: 'Maldives Water Villa Retreat', rating: 5, photo: 'maldives', body: 'Seamless honeymoon. Seaplane, villa upgrade and a surprise dinner on the sandbank were all arranged without us asking twice.' },
  { name: 'The Iyer family', trip: 'Vietnam: Hanoi, Ha Long Bay & Hoi An', rating: 4, photo: 'hoian', body: 'Great pacing for kids and grandparents. The Ha Long overnight cruise was the highlight. One hotel in Hanoi was a bit far from the old quarter.' },
];

export const stories = [
  { title: 'The best time to visit Japan for cherry blossoms in 2027', tag: 'Guides', photo: 'fuji', minutes: 8 },
  { title: '10 days in Uzbekistan: a Silk Road itinerary', tag: 'Itineraries', photo: 'r_central', minutes: 12 },
  { title: 'Bhutan for first-timers: permits, SDF and what to pack', tag: 'Know before you go', photo: 'bhutan', minutes: 6 },
];

// `destination`: the site destination (data/destinations) the photo shows (the copy block's "Explore" link when a slide
// gives none); null when the site has no page for it. Phones show exactly the same slides as desktop: the same photo,
// caption and headline; only the crop (focusPhone) and the headline's place and line breaks (copy.phoneAt) may differ (lib/hero-slide.ts).
// `focus` is the photo's subject (CSS object-position), so narrow screens crop around it rather than the centre.
// `copy`: the slide's own text block on the photo (HeroClient): a small label, a two-line headline (the word between
// *asterisks* in the accent colour), the headline font (hero-fonts.ts), its size at a 1920px window, where it sits
// (`at`, see HeroCopy) and its entrance (`fx`). `link` names the country page for "Explore <name> trips"; it is shown
// only when that page exists (Hero.tsx). A slide without `copy` gets the brand block (heroCopy below).
export type HeroCopy = {
  label: string;
  lines: [string, string];
  font: 'marcellus' | 'shippori' | 'cormorant' | 'reemKufi' | 'outfit' | 'elMessiri';
  size: number;
  accent: string;
  /** low-centre: centred, ending 34px above the search bar. left: at the content column's left edge, its top at `top`
   *  of the hero's height. left-low: at the left edge, ending `gap` px above the search bar. split: one line split
   *  around the boat in the photo (`boat`: its centre and width as fractions of the photo file). */
  at: 'low-centre' | 'left' | 'left-low' | 'split';
  top?: number;
  gap?: number;
  boat?: { x: number; y: number; w: number };
  fx: 'rise' | 'left' | 'split' | 'focus' | 'settle' | 'wipe';
  link?: { slug: string; name: string };
  /** Where the headline sits below 1024px (HeroClient placeCopy, hero.module.css). Default: { at: 'middle' }.
   *  Phones, below 768px (owner-approved places on a 393 × 852 iPhone, Dec 2026):
   *  - at 'middle': centred in the space between the search bar and the link row;
   *  - at 'centre' / 'left': the block's top (the label's top) at `top` of the hero's height, centred, or in a left
   *    column (at most 46% of the content width);
   *  - at 'split': one line split around the boat in the photo (`boat` above gives its centre; `hull`: the hull's width
   *    and the height of its front tip, as fractions of the photo file), the label centred above the boat;
   *  always at least 14px below the search bar and 14px above the "or plan a custom trip" row.
   *  `lines`: the headline's phone line breaks, the same words as `lines` in more lines. `oneLineLabel`: the label never
   *  wraps. `tablet` (768–1023px, prompt C5): 'top' (centred, about 16px under the search bar), 'middle' (centred in the
   *  photo's middle) or 'top-left' (a narrow left column under the search bar); default middle.
   *  `fx`: the headline's entrance on phones only (the same choices as `fx`); default `fx`. Desktop always plays `fx`,
   *  tablets their one short fade (HeroClient enterCopy).
   *  `boatCentre` (split only): on phones the photo is placed so the boat sits exactly in the screen's horizontal centre
   *  at every screen shape (HeroClient: a phone-only crop worked out from the drawn photo), and both halves of the line
   *  are made the same width, so the four gaps (screen edge, half, boat, half, screen edge) are equal. */
  phoneAt?: {
    at: 'middle' | 'centre' | 'left' | 'split';
    top?: number;
    lines?: readonly string[];
    hull?: { w: number; tip: number };
    oneLineLabel?: boolean;
    tablet?: 'top' | 'middle' | 'top-left';
    fx?: 'rise' | 'left' | 'split' | 'focus' | 'settle' | 'wipe';
    boatCentre?: boolean;
  };
};
/** A slide's copy block; a slide with none gets the brand line for its country, placed and animated as El Nido's. */
export function heroCopy(s: { name: string; country: string; destination: string | null; copy?: HeroCopy }): HeroCopy {
  if (s.copy) return s.copy;
  const country = s.country || s.name;
  return {
    label: [s.name, s.country].filter(Boolean).join(' · '),
    lines: [`Discover *${country},*`, 'Crafted Around You'],
    font: 'marcellus',
    size: 58,
    accent: '#FEB112',
    at: 'low-centre',
    fx: 'rise',
    ...(s.destination ? { link: { slug: s.destination, name: country } } : {}),
  };
}
export const heroSlides = [
  // Image speed (Dec 2026): `original: true` below no longer means "sent as the untouched file". Those photos are still
  // read from the owner's full-size originals (not the 2560px copies in public/optimized/: a 1440px retina screen
  // draws the hero 2880 pixels wide, and a 2560 copy looked softer there), but Next now resizes them to the screen
  // and sends WebP q92, with sizes worked out from the photo's shape (HeroClient). Older notes below that say
  // "served as the file on disk" describe how it was before.
  // The hero's search placeholder types each slide's country (copy.link.name) while that slide shows (HeroClient).
  // The owner's Thailand cover (cover images/thailandcover.png, 1672 × 941): focus 50% 42% keeps the sun and the beach
  // between the islands in view; wide, short screens lose sky and the lower water. previousPhoto: the slide's earlier
  // photo, kept on purpose (owner's request), not used; switch back by setting photo: 'phiphi' and focus: '50% 50%'.
  // sizes: on a phone the 16:9 photo fills the tall hero, so it is drawn about 3.6 screen widths wide (the file is only
  // 1672px wide): ask for that width there, so phones get the full file rather than a small copy enlarged.
  // was: { photo: 'hero_thailand', previousPhoto: 'phiphi', name: 'Phi Phi Islands', country: 'Thailand', destination: 'thailand', focus: '50% 42%', sizes: '(max-width: 767px) 356vw, 100vw' },
  // was: { photo: 'hero_el_nido', previousPhoto: 'hero_thailand', name: 'El Nido', country: 'Philippines', destination: 'thailand', focus: '50% 50%', focusPhone: '50% 60%', sizes: '100vw', original: true },
  // was (the owner's enhanced photo, public/THAILAND1-enhanced.jpg, 2576 × 1929; kept on purpose, owner's request):
  // { photo: 'hero_el_nido_enhanced', previousPhoto: 'hero_el_nido', name: 'El Nido', country: 'Philippines', destination: 'thailand', focus: '50% 32%', topGuard: { y: 0.106, max: 0.38 }, focusPhone: '50% 60%', sizes: '100vw', original: true },
  // Now the owner's original aerial lagoon (public/THAILAND1.jpg, 4011 × 3004, about 4:3; the same framing as the
  // enhanced copy), with no layer over it (hero.module.css, data-slide 'hero_el_nido'; those rules cover both photos).
  // previousPhoto: 'hero_el_nido_enhanced' is kept on purpose, owner's request, not used: switch back by replacing this
  // line with the one in its "was:" note. focus 50% 32% (from 768px, in the one-screen hero) starts the photo on the
  // open sea just below the horizon; topGuard raises it where needed (up to 43%) so the pale sky, the far islands and the
  // haze under them (the top 10.6% of the file) stay off screen and the small boat (its foot at 58.2% of the file) sits
  // above the headline (HeroClient); 50% 60% on phones.
  // original: served as the file on disk, untouched (next/image unoptimized: no resize, no re-encode), so it is as sharp
  // as the owner's file; sizes stays 100vw (the browser gets the one file whatever the size).
  // Phones show this slide exactly as desktop does: the El Nido photo, "El Nido · Philippines" (owner's correction, Dec
  // 2026; mobile M2 had swapped in Thailand's Phi Phi photo and Thailand's trips). The Philippines has no page: null.
  { photo: 'hero_el_nido', previousPhoto: 'hero_el_nido_enhanced', name: 'El Nido', country: 'Philippines', destination: null, focus: '50% 32%', topGuard: { y: 0.106, max: 0.43, keepAbove: 0.582 }, focusPhone: '50% 60%', sizes: '100vw', original: true,
    copy: { label: 'El Nido · Philippines', lines: ['Discover *Asia,*', 'Crafted Around You'], font: 'marcellus', size: 58, accent: '#FEB112', at: 'low-centre', fx: 'rise', link: { slug: 'philippines', name: 'Philippines' }, phoneAt: { at: 'centre', top: 0.46, tablet: 'middle' } } satisfies HeroCopy },
  // was (kept on purpose, owner's request): { photo: 'hero_japan', name: 'Mount Fuji', country: 'Japan', destination: 'japan', focus: '45% 100%' },
  // Now the owner's enhanced Mount Fuji (public/JAPAN1 ENHANCED.jpg, 3840 × 2160), served as the file on disk
  // (original: next/image unoptimized), with no layer over the whole photo (hero.module.css). focus 50% 62%: the whole
  // mountain and its snow cap above the headline, the copy on the dark hills and orange trees, the lake on the right;
  // 50% 60% on phones. previousPhoto: 'hero_japan' is kept on purpose, owner's request, not used: switch back by
  // replacing this line with the one in its "was" note.
  { photo: 'hero_japan_fuji_enhanced', previousPhoto: 'hero_japan', name: 'Mount Fuji', country: 'Japan', destination: 'japan', focus: '50% 62%', focusPhone: '50% 60%', sizes: '100vw', original: true,
    copy: { label: 'Mount Fuji · Japan', lines: ['Autumn at the foot', 'of Mount *Fuji*'], font: 'shippori', size: 60, accent: '#FFB7CD', at: 'left', top: 0.48, fx: 'left', link: { slug: 'japan', name: 'Japan' }, phoneAt: { at: 'centre', top: 0.4514, fx: 'focus', tablet: 'middle' } } satisfies HeroCopy },
  // Removed from the hero (owner's request); kept here so it can come back in one line:
  // { photo: 'hero_taj', name: 'Taj Mahal', country: 'India', destination: null, focus: '50% 50%' },
  // Maldives, Dubai and Singapore: the owner's photos (public/MALDIVES.jpg, public/DUBAI.jpg, public/singapore.jpg; the two
  // wider than 3200px are served from 3200px copies in public/images/hero). focus is the desktop focal point, focusPhone
  // the one below 768px. sizes: on a phone the photo fills the tall hero, so it is drawn 2.7–3.6 screen widths wide: ask
  // for that width there (as for Thailand), so phones get a sharp file. previousPhoto: the slide's earlier photo, kept on
  // purpose (owner's request), not used; switch back by replacing the line with the one in its "was:" note.
  // was: { photo: 'hero_dubai', name: 'Dubai skyline', country: 'UAE', destination: 'dubai', focus: '55% 50%' },
  // was (kept on purpose, owner's request): { photo: 'hero_dubai_downtown', previousPhoto: 'hero_dubai', name: 'Dubai skyline', country: 'UAE', destination: 'dubai', focus: '48% 10%', focusPhone: '45% 50%', sizes: '(max-width: 767px) 300vw, 100vw' },
  // Now the owner's enhanced Burj Al Arab at dusk (public/DUBAI ENHANCED.jpg, 3840 × 2160), served as the file on disk
  // (original: next/image unoptimized), with no layer over the whole photo (hero.module.css). focus 50% 55%, held by
  // tipGuard so the mast's tip (5.8% down the file) stays 12px below the top on every window (HeroClient): the whole
  // building, mast tip included, on the right and the sea behind the search bar; 72% 55% on phones, so the building is
  // in view. Its headline shade was removed (owner's request: no shade behind any headline); the copy sits in the
  // evening sky at the left. previousPhoto: 'hero_dubai_downtown' is kept on purpose, owner's request, not used:
  // switch back by replacing this line with the one in its "was" note.
  { photo: 'hero_dubai_burj_enhanced', previousPhoto: 'hero_dubai_downtown', name: 'Burj Al Arab', country: 'Dubai', destination: 'dubai', focus: '50% 55%', tipGuard: { y: 0.058, gap: 12 }, focusPhone: '72% 55%', sizes: '100vw', original: true,
    copy: { label: 'Burj Al Arab · Dubai', lines: ['Evenings on the', 'Arabian *Gulf*'], font: 'reemKufi', size: 60, accent: '#FFC857', at: 'left', top: 0.32, fx: 'focus', link: { slug: 'dubai', name: 'Dubai' }, phoneAt: { at: 'left', top: 0.23, lines: ['Evenings', 'on the', 'Arabian *Gulf*'], fx: 'left', tablet: 'top-left' } } satisfies HeroCopy },
  // was: { photo: 'hero_maldives', name: 'Turquoise lagoon', country: 'Maldives', destination: 'maldives', focus: '55% 50%' },
  // was (kept on purpose, owner's request): { photo: 'hero_maldives_lagoon', previousPhoto: 'hero_maldives', name: 'Turquoise lagoon', country: 'Maldives', destination: 'maldives', focus: '60% 70%', focusPhone: '67% 50%', sizes: '(max-width: 767px) 356vw, 100vw' },
  //   (its file, public/MALDIVES.jpg, now holds the boat photo below; the beach-villas original is in git history and
  //   as a 3200px copy, public/images/hero/maldives-beach-villas-lagoon-3200.jpg)
  // was (kept on purpose, owner's request): { photo: 'hero_japan_lakes_enhanced', previousPhoto: 'hero_maldives_lagoon', name: 'Fuji Five Lakes', country: 'Japan', destination: 'maldives', focus: '50% 30%', focusPhone: '45% 35%', sizes: '100vw', original: true },
  // Now the owner's Maldives photo (public/MALDIVES.jpg, 5078 × 3613): a small boat from directly above, crossing
  // turquoise reef water with a white trail. Served as the file on disk (original: next/image unoptimized), with no layer
  // over the whole photo (hero.module.css). Caption just "Maldives" (no country). focus 50% 35%: the boat in the centre
  // just above the headline, its trail running down behind the headline and the search bar; 48% 40% on phones.
  // Its headline shade was removed (owner's request: no shade behind any headline); the copy is split around the boat.
  // previousPhoto: 'hero_japan_lakes_enhanced' is kept on purpose, owner's request, not used: switch back by
  // replacing this line with the one in its "was" note.
  { photo: 'hero_maldives_boat', previousPhoto: 'hero_japan_lakes_enhanced', name: 'Maldives', country: '', destination: 'maldives', focus: '50% 35%', focusPhone: '48% 40%', sizes: '100vw', original: true,
    copy: { label: 'Indian Ocean', lines: ['The *Maldives*', 'is calling you'], font: 'cormorant', size: 74, accent: '#FFE2A8', at: 'split', boat: { x: 0.48, y: 0.457, w: 0.06 }, fx: 'split', link: { slug: 'maldives', name: 'Maldives' }, phoneAt: { at: 'split', hull: { w: 0.039, tip: 0.3717 }, boatCentre: true, tablet: 'top' } } satisfies HeroCopy },
  // Vietnam, Singapore and Malaysia: the owner's photos public/VEITNAM.jpg, public/SINGAPORE1.jpg and public/MALAYSIA.jpg,
  // served from 3200px copies in public/images/hero. Same fields as above (focus / focusPhone / sizes). previousPhoto is
  // kept on purpose (owner's request), not used: switch back by replacing the line with the one in its "was:" note.
  // The Vietnam photo's exact location is to be confirmed by the owner, so its caption names no site.
  // was: { photo: 'hero_vietnam', name: 'Lan Ha Bay', country: 'Vietnam', destination: 'vietnam', focus: '60% 50%' },
  // Removed from the hero for now (owner's request); kept so it can come back in one line (and 'Vietnam' back in
  // TYPEWRITER_WORDS, lib/search-config.ts):
  // { photo: 'hero_vietnam_temple', previousPhoto: 'hero_vietnam', name: 'Temple below limestone cliffs', country: 'Vietnam', destination: 'vietnam', focus: '50% 68%', focusPhone: '52% 50%', sizes: '(max-width: 767px) 280vw, 100vw' },
  // first owner's photo (public/singapore.jpg), kept too: previousPhoto: 'hero_singapore_marina_bay', focus: '40% 44%', focusPhone: '16% 50%', sizes: '(max-width: 767px) 267vw, 100vw'
  // was: { photo: 'hero_singapore', name: 'Marina Bay Sands', country: 'Singapore', destination: 'singapore', focus: '48% 50%' },
  // was (kept on purpose, owner's request): { photo: 'hero_singapore_aerial', previousPhoto: 'hero_singapore_marina_bay', name: 'Marina Bay Sands', country: 'Singapore', destination: 'singapore', focus: '50% 8%', focusPhone: '64% 50%', sizes: '(max-width: 767px) 259vw, 100vw' },
  // Now the owner's wide sunset view (public/SINGAPORE (2).png, 3840 × 1600, 2.4:1), served as the file on disk
  // (original: next/image unoptimized), with no layer over the whole photo (hero.module.css). Wider than the hero, so
  // its full height shows and only the sides are cut: focus 42% 50%, lowered by leftGuard where needed so Marina Bay
  // Sands' roof deck (its left tip 4.6% across the file) stays 8px inside the left edge (HeroClient); whole at the left, the
  // business district at the right; 14% 50% on phones (Marina Bay Sands in view). headlineShade: one soft shade behind
  // the headline group only (it sits over buildings and bright street lights), stronger and wider than the default;
  // it moves with this photo. previousPhoto: 'hero_singapore_aerial' is kept on purpose, owner's request, not used:
  // switch back by replacing this line with the one in its "was" note.
  // Removed from the hero (owner's request); kept so it can come back in one line:
  // { photo: 'hero_singapore_marina_sunset', previousPhoto: 'hero_singapore_aerial', name: 'Marina Bay', country: 'Singapore', destination: 'singapore', focus: '42% 50%', leftGuard: { x: 0.046, gap: 8 }, focusPhone: '14% 50%', sizes: '100vw', original: true, headlineShade: { strength: 0.42, side: 120, below: 40 } },
  // Added right after the Marina Bay slide (owner's request): the owner's enhanced copy of the same sunset view
  // (public/SINGAPORE_2_ENHANCED.jpg, 3840 × 1600), served as the file on disk (original: next/image unoptimized), with
  // no layer over the whole photo. Same fitting as the Marina Bay slide above (same framing): focus 42% 50% held by
  // leftGuard so Marina Bay Sands stays whole, 14% 50% on phones, and the same stronger headline shade.
  // Removed from the hero (owner's request); kept so it can come back in one line:
  // { photo: 'hero_singapore_sunset_enhanced', name: 'Marina Bay at sunset', country: 'Singapore', destination: 'singapore', focus: '42% 50%', leftGuard: { x: 0.046, gap: 8 }, focusPhone: '14% 50%', sizes: '100vw', original: true, headlineShade: { strength: 0.42, side: 120, below: 40 } },
  // Added right after the Singapore slide, so the two Singapore photos play one after the other: the owner's enhanced
  // Jewel Changi Airport waterfall (public/SINGAPORE ENHANCED.jpg, 3840 × 2160), served as the file on disk (original:
  // next/image unoptimized), with no layer over the whole photo (hero.module.css) and no headline shade (the copy sits
  // on the dark forest). Same destination and display time as the Singapore slide. focus 50% 40%: the waterfall down
  // the centre, its top ring below the header, its glowing pool behind the search bar; 52% 45% on phones. Its bright
  // roof sits behind the header, so this slide has a stronger, taller top shade (hero.module.css).
  { photo: 'hero_singapore_jewel_enhanced', name: 'Jewel Changi Airport', country: 'Singapore', destination: 'singapore', focus: '50% 40%', focusPhone: '43% 45%', sizes: '100vw', original: true,
    copy: { label: 'Jewel Changi · Singapore', lines: ['A *waterfall*', 'under a glass sky'], font: 'outfit', size: 60, accent: '#F0B4FF', at: 'left-low', gap: 55, fx: 'settle', link: { slug: 'singapore', name: 'Singapore' }, phoneAt: { at: 'left', top: 0.385, lines: ['A *waterfall*', 'under a', 'glass sky'], oneLineLabel: true, tablet: 'top-left' } } satisfies HeroCopy },
  // Last, after Singapore, as the typewriter's last word (lib/search-config.ts). `country` holds the city here so the
  // caption reads "Petronas Twin Towers, Kuala Lumpur"; the typewriter word "Malaysia" matches it by its destination.
  { photo: 'hero_malaysia_petronas', name: 'Petronas Twin Towers', country: 'Kuala Lumpur', destination: 'malaysia', focus: '50% 0%', focusPhone: '51% 50%', sizes: '(max-width: 767px) 301vw, 100vw',
    copy: { label: 'Petronas Twin Towers · Malaysia', lines: ['Twin towers over', 'Kuala *Lumpur*'], font: 'elMessiri', size: 50, accent: '#FFD98A', at: 'left', top: 0.48, fx: 'wipe', link: { slug: 'malaysia', name: 'Malaysia' }, phoneAt: { at: 'centre', top: 0.27, tablet: 'top' } } satisfies HeroCopy },
];

// DEMO VALUES: replace with the real figures before launch. The IATA number is an obvious placeholder on purpose.
export const heroTrust = {
  rating: 4.8,
  reviewCount: 12400,
  reviewsUrl: 'https://www.google.com/maps',
  travellers: '200,000+',
  iataNumber: 'IATA 00000000',
};

export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function formatINR(n: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
}

export function discountPercent(price: number, compareAt: number) {
  return Math.round((1 - price / compareAt) * 100);
}
