export type OfferTab = 'holidays' | 'hotels' | 'activities';

/** Each theme is a fixed printed palette and typeface (components/offers-themed-passes.css). New offers reuse one. */
export type OfferTheme = 'early' | 'kids' | 'visa' | 'honey' | 'group' | 'bank';

export type BankRef = {
  name: string;
  /**
   * Official logo from the bank's own website, in public/images/banks/ (sources in SOURCES.md). It sits straight on the
   * navy card, so use the bank's reversed / on-dark version where one exists. Never drawn, recoloured or stretched; the
   * bank's name shows instead while the file is missing. width/height are the file's intrinsic size, so the <img>
   * reserves the right shape before it loads.
   */
  logo: { src: string; width?: number; height?: number };
};

export type Offer = {
  id: string;
  tab: OfferTab;
  theme: OfferTheme;
  /** Shows the "Best deal" ribbon. Mark one offer only. */
  featured?: boolean;
  /** One short line (max. ~17 characters, so it fits beside the ribbon), e.g. "Thailand · Family". Not shown on bank cards. */
  kicker?: string;
  /** Small line above the big value: "Save up to", "Flat", "Under 12 years". */
  pre: string;
  /** The big value: "₹12,000", "18% off", "Kids free!", "Visa free". */
  figure: string;
  /** Short line under the big value on the card. */
  cardLine?: string;
  /** Honeymoon theme: a script line shown instead of the headline. */
  script?: string;
  /** One or two sentences. */
  title: string;
  /** Saving context for the fine print; "Valid till …" and "T&Cs apply" are added after it. */
  fine: string;
  /** Extra terms for the T&Cs dialog, on top of the standard ones. */
  terms?: string[];
  /** Last day of the offer, YYYY-MM-DD. */
  validTill: string;
  /** Details popup: its title, e.g. "Early bird saving". */
  headline: string;
  /** Details popup: 4–5 short plain-English lines on who it's for, what you get and the key conditions. */
  points: string[];
  /** Details popup: "Enter code at checkout" / "Applied automatically" / "Applied at payment". */
  howToUse: string;
  /** The offer's full terms. */
  termsUrl: string;
  /** No code means the saving is applied at checkout. */
  code?: string;
  href: string;
  /** WebP made by scripts/convert-offer-images.mjs from originals/<name>.jpg (credits in CREDITS.md). Never reuse a photo shown elsewhere on the site. */
  image?: string;
  imageAlt?: string;
  /** CSS object-position that keeps the subject in frame. */
  imageFocus?: string;
  /** Phone coupon badge symbol, when the theme's default doesn't suit the offer (e.g. "%" on a percentage deal). */
  symbol?: string;
  /** Group theme: the minimum group size, drawn as a row of people (and "6+" on the phone coupon). */
  minGroup?: number;
  /** Visa theme: the rubber stamp text. */
  stamp?: string;
  /** Bank theme only. */
  bank?: BankRef;
  partners?: BankRef[];
  /** Bank theme: the chip on the card's side, e.g. "No-cost EMI · 6 months". */
  perk?: string;
};

export const OFFER_TABS: { id: OfferTab; label: string }[] = [
  { id: 'holidays', label: 'Holidays' },
  { id: 'hotels', label: 'Hotels' },
  { id: 'activities', label: 'Activities' },
];

/** Cards shown per tab; extra offers in a tab are ignored. */
export const MAX_OFFERS_PER_TAB = 6;

const BANKS = {
  // Each bank's on-dark logo from its own website (sources in public/images/banks/SOURCES.md); width/height are the files' own.
  hdfc: { name: 'HDFC Bank', logo: { src: '/images/banks/hdfc.svg', width: 178, height: 35 } },
  icici: { name: 'ICICI Bank', logo: { src: '/images/banks/icici.svg', width: 194, height: 40 } },
  axis: { name: 'Axis Bank', logo: { src: '/images/banks/axis.svg', width: 150, height: 38 } },
  sbi: { name: 'SBI Card', logo: { src: '/images/banks/sbi-card.svg', width: 148, height: 28 } },
} satisfies Record<string, BankRef>;

export const OFFERS: Offer[] = [
  // Holidays
  {
    id: 'asia-early-bird',
    headline: 'Early bird saving',
    points: [
      'For any Asia holiday booked at least 60 days before departure.',
      'Save up to ₹12,000 on holidays priced above ₹1,20,000.',
      'The booking needs at least 2 travellers.',
      'One code per booking; it can’t be combined with other offers.',
    ],
    howToUse: 'Enter code at checkout',
    termsUrl: '/offers/terms#asia-early-bird',
    tab: 'holidays',
    theme: 'early',
    featured: true,
    kicker: 'Early bird',
    pre: 'Save up to',
    figure: '₹12,000',
    cardLine: 'Book 60 days ahead',
    title: 'Lock any Asia holiday two months early and save on every traveller.',
    fine: 'On holidays above ₹1,20,000 · Min. 2 travellers',
    validTill: '2026-12-31',
    code: 'EARLY12K',
    href: '/tour-packages',
    image: '/images/offers/asia-early-bird.webp',
    imageAlt: 'Yasaka pagoda above a quiet Kyoto lane, framed by a pink weeping cherry tree under a soft early sky',
    imageFocus: '66% 50%',
  },
  {
    id: 'thailand-kids',
    headline: 'Kids stay and fly free',
    points: [
      'For families on Phuket and Krabi holidays.',
      'Up to 2 children under 12 stay and fly free.',
      'Each child shares a room with 2 paying adults.',
      'Applied when you enter the children’s ages at booking.',
    ],
    howToUse: 'Applied automatically',
    termsUrl: '/offers/terms#thailand-kids',
    tab: 'holidays',
    theme: 'kids',
    kicker: 'Thailand · Family',
    pre: 'Under 12 years',
    figure: 'Kids free!',
    cardLine: 'Stay and fly free',
    title: 'Two children stay and fly free with two paying adults on Phuket and Krabi holidays.',
    fine: 'With 2 paying adults · Max. 2 children',
    validTill: '2027-02-28',
    href: '/tour-packages?q=Thailand',
    image: '/images/offers/thailand-kids.webp',
    imageAlt: 'Mother and young son on a sunny beach below a limestone sea stack at Ao Nang, Krabi, Thailand',
    imageFocus: '42% 80%',
  },
  {
    id: 'dubai-visa',
    headline: 'UAE visa included',
    points: [
      'For Indian passport holders on a Dubai holiday.',
      'The holiday must be 5 nights or longer.',
      'We apply for your UAE tourist visa at no extra cost.',
      'The visa decision is made by UAE immigration.',
    ],
    howToUse: 'Applied automatically',
    termsUrl: '/offers/terms#dubai-visa',
    tab: 'holidays',
    theme: 'visa',
    kicker: 'UAE · Dubai',
    pre: 'On 5-night packages',
    figure: 'Visa free',
    cardLine: 'Tourist visa included',
    title: 'We arrange your UAE tourist visa at no cost on every Dubai holiday of five nights or more.',
    fine: 'Dubai holidays of 5+ nights · Indian passport holders',
    stamp: 'Approved',
    validTill: '2026-12-15',
    href: '/tour-packages?q=Dubai',
    image: '/images/offers/dubai-visa.webp',
    imageAlt: 'Burj Khalifa rising above the Dubai skyline in warm golden-hour haze',
    imageFocus: '55% 35%',
  },
  {
    id: 'bali-honeymoon',
    headline: 'Honeymoon saving in Bali',
    points: [
      'For couples booking a Bali honeymoon package.',
      'Flat 18% off the package price.',
      'Minimum stay of 4 nights.',
      'Includes the private pool villa, candlelit dinner and couples spa listed in the package.',
    ],
    howToUse: 'Enter code at checkout',
    termsUrl: '/offers/terms#bali-honeymoon',
    tab: 'holidays',
    theme: 'honey',
    kicker: 'Bali · Honeymoon',
    pre: 'Flat',
    figure: '18% off',
    script: 'honeymoon escapes',
    title: 'Private pool villa, a candlelit dinner and a couples spa across Ubud and Seminyak.',
    fine: 'On Bali honeymoon packages · Min. 4 nights',
    validTill: '2027-01-31',
    code: 'BALILOVE',
    href: '/tour-packages?q=Bali',
    image: '/images/offers/bali-honeymoon.webp',
    imageAlt: 'Couple sharing a floating breakfast in a jungle infinity pool in Bali',
    imageFocus: '36% 55%',
  },
  {
    id: 'hdfc-emi',
    headline: 'HDFC Bank card offer',
    points: [
      'For holidays paid with an HDFC Bank credit card.',
      'Instant 10% off, up to ₹15,000.',
      'The booking must be above ₹50,000.',
      'No-cost EMI for 6 months on eligible cards.',
    ],
    howToUse: 'Applied at payment',
    termsUrl: '/offers/terms#hdfc-emi',
    tab: 'holidays',
    theme: 'bank',
    pre: 'Instant',
    figure: '10% off',
    cardLine: 'Up to ₹15,000 off with credit cards',
    title: 'Up to ₹15,000 off with HDFC Bank credit cards, plus no-cost EMI for 6 months.',
    fine: 'Max. ₹15,000 off · On bookings above ₹50,000',
    validTill: '2026-11-30',
    href: '/tour-packages',
    bank: BANKS.hdfc,
    partners: [BANKS.icici, BANKS.axis, BANKS.sbi],
    perk: 'No-cost EMI · 6 months',
  },
  {
    id: 'vietnam-group',
    headline: 'Group tour saving',
    points: [
      'For groups of 6 or more on one booking.',
      'Flat ₹8,000 off the booking.',
      'Covers Hanoi, Ha Long Bay and Hoi An with a Hindi-speaking tour manager.',
      'Everyone travels on the same dates.',
    ],
    howToUse: 'Enter code at checkout',
    termsUrl: '/offers/terms#vietnam-group',
    tab: 'holidays',
    theme: 'group',
    kicker: 'Vietnam · Groups',
    pre: 'Flat',
    figure: '₹8,000',
    cardLine: 'Off group tours',
    title: 'Hanoi, Ha Long Bay and Hoi An with a Hindi-speaking tour manager.',
    fine: 'Per booking · Groups of 6 or more',
    minGroup: 6,
    validTill: '2026-12-20',
    code: 'VIETGRP8',
    href: '/tour-packages?q=Vietnam',
    image: '/images/offers/vietnam-group.webp',
    imageAlt: 'Travellers in life jackets on two rowing boats among the limestone islands of Ha Long Bay, Vietnam',
    imageFocus: '66% 62%',
  },

  // Hotels
  {
    id: 'maldives-villas',
    headline: 'Fourth night free',
    points: [
      'For overwater villa stays in the Maldives.',
      'Stay 4 nights and pay for 3.',
      'Minimum stay of 4 nights.',
      'Subject to villa availability.',
    ],
    howToUse: 'Enter code at checkout',
    termsUrl: '/offers/terms#maldives-villas',
    tab: 'hotels',
    theme: 'honey',
    kicker: 'Maldives · Villas',
    pre: 'Stay 4, pay 3',
    figure: '4 = 3',
    script: 'overwater villa nights',
    title: 'Stay four nights in an overwater villa and pay for three.',
    fine: 'On overwater villas · Min. 4 nights',
    validTill: '2027-03-31',
    code: 'STAY4PAY3',
    href: '/tour-packages?q=Maldives',
    image: '/images/offers/maldives-villas.webp',
    imageAlt: 'Overwater villa above a turquoise lagoon under a pink and purple sunset sky, Maldives',
    imageFocus: '50% 60%',
  },
  {
    id: 'singapore-hotels',
    headline: 'City hotel saving',
    points: [
      'For selected Marina Bay and Orchard Road hotels.',
      '25% off the room rate, with breakfast included.',
      'Minimum stay of 2 nights.',
      'Subject to hotel availability.',
    ],
    howToUse: 'Enter code at checkout',
    termsUrl: '/offers/terms#singapore-hotels',
    tab: 'hotels',
    theme: 'group',
    kicker: 'Singapore stays',
    pre: 'Save',
    figure: '25% off',
    cardLine: 'Breakfast included',
    title: 'Hand-picked Marina Bay and Orchard Road hotels with breakfast included.',
    fine: 'Marina Bay & Orchard Road hotels · Min. 2 nights',
    validTill: '2026-12-31',
    code: 'SGSTAY25',
    href: '/tour-packages?q=Singapore',
    image: '/images/offers/singapore-hotels.webp',
    imageAlt: 'Marina Bay Sands hotel reflected in still water beyond a green lawn, Singapore',
    imageFocus: '50% 45%',
  },
  {
    id: 'icici-hotels',
    headline: 'ICICI Bank cashback',
    points: [
      'For hotel bookings paid with an ICICI Bank card.',
      'Flat ₹5,000 cashback.',
      'The hotel booking must be above ₹40,000.',
      'Cashback is given by ICICI Bank on the card you pay with.',
    ],
    howToUse: 'Applied at payment',
    termsUrl: '/offers/terms#icici-hotels',
    tab: 'hotels',
    theme: 'bank',
    pre: 'Flat',
    figure: '₹5,000',
    cardLine: 'Cashback on hotel bookings',
    title: 'Flat ₹5,000 back on hotel bookings above ₹40,000 with ICICI Bank cards.',
    fine: 'On hotel bookings above ₹40,000',
    validTill: '2026-11-30',
    href: '/tour-packages',
    bank: BANKS.icici,
    perk: 'Card cashback',
  },
  {
    id: 'kyoto-ryokan',
    headline: 'Ryokan stay saving',
    points: [
      'For traditional ryokan inns in Kyoto.',
      '15% off the stay.',
      'Includes the kaiseki dinners and private onsen baths listed for each inn.',
      'Minimum stay of 2 nights.',
    ],
    howToUse: 'Enter code at checkout',
    termsUrl: '/offers/terms#kyoto-ryokan',
    tab: 'hotels',
    theme: 'early',
    kicker: 'Kyoto · Ryokans',
    symbol: '%',
    pre: 'Save',
    figure: '15% off',
    cardLine: 'Kaiseki dinner and onsen',
    title: 'Traditional Kyoto inns with kaiseki dinners and private onsen baths.',
    fine: 'On ryokan stays · Min. 2 nights',
    validTill: '2027-01-15',
    code: 'RYOKAN15',
    href: '/tour-packages?q=Japan',
    image: '/images/offers/kyoto-ryokan.webp',
    imageAlt: 'Tatami room with two chairs and a low table by a window onto autumn maples, in a traditional Japanese inn',
    imageFocus: '50% 50%',
  },

  // Activities
  {
    id: 'dubai-safari',
    headline: 'Second safari ticket free',
    points: [
      'For the evening desert safari with BBQ dinner in Dubai.',
      'Buy one adult ticket and get the second free.',
      'Both tickets are for the same date.',
      'Subject to availability.',
    ],
    howToUse: 'Enter code at checkout',
    termsUrl: '/offers/terms#dubai-safari',
    tab: 'activities',
    theme: 'visa',
    kicker: 'Dubai · Safari',
    pre: 'Second ticket free',
    figure: '1 + 1',
    cardLine: 'Evening safari with BBQ',
    title: 'Buy one evening desert safari with BBQ dinner and the second is on us.',
    fine: 'Per pair of adult tickets',
    validTill: '2026-12-31',
    code: 'DUNES2',
    href: '/tour-packages?q=Dubai',
    image: '/images/offers/dubai-safari.webp',
    imageAlt: 'Man in a white kandura beside two resting camels on the Dubai desert sand under a warm evening sky',
    imageFocus: '85% 70%',
  },
  {
    id: 'singapore-gardens',
    headline: 'Attraction pass saving',
    points: [
      'One pass for Gardens by the Bay, Sentosa and the Night Safari.',
      '20% off the 3-attraction pass.',
      'For adults and children.',
      'Subject to each attraction’s opening days.',
    ],
    howToUse: 'Enter code at checkout',
    termsUrl: '/offers/terms#singapore-gardens',
    tab: 'activities',
    theme: 'kids',
    kicker: 'Singapore · Parks',
    pre: 'Save',
    figure: '20% off',
    cardLine: 'Three parks, one pass',
    title: 'Gardens by the Bay, Sentosa and the Night Safari on one discounted pass.',
    fine: 'On the 3-attraction pass · Adults and children',
    validTill: '2027-01-31',
    code: 'SGPASS20',
    href: '/tour-packages?q=Singapore',
    image: '/images/offers/singapore-gardens.webp',
    imageAlt: 'Visitor in yellow by the lake and fountain below the Supertrees at Gardens by the Bay, Singapore',
    imageFocus: '60% 65%',
  },
  {
    id: 'hoi-an-classes',
    headline: 'Food tour saving',
    points: [
      'For Hoi An street-food walks and cooking classes.',
      'Flat ₹1,500 off per traveller.',
      'Book it together with any Vietnam holiday.',
      'Applied when you add it to your trip.',
    ],
    howToUse: 'Applied automatically',
    termsUrl: '/offers/terms#hoi-an-classes',
    tab: 'activities',
    theme: 'group',
    kicker: 'Hoi An · Food',
    symbol: '₹',
    pre: 'Flat',
    figure: '₹1,500',
    cardLine: 'Off food tours and classes',
    title: 'Hoi An street-food walks and cooking classes, booked with any Vietnam trip.',
    fine: 'Per traveller · With any Vietnam holiday',
    validTill: '2026-12-31',
    href: '/tour-packages?q=Vietnam',
    image: '/images/offers/hoi-an-classes.webp',
    imageAlt: 'Vendor in a conical hat carrying baskets of fresh greens past the yellow walls of Hội An Ancient Town, Vietnam',
    imageFocus: '35% 55%',
  },
];
