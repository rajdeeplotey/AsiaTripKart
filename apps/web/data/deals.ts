export type DealLayout = 'poster' | 'stacked' | 'split' | 'editorial';

export type Deal = {
  id: string;
  image: string;
  alt: string;
  href: string;
  layout: DealLayout; // each layout has its own banner design
  // Banner text on top of the photo. A deal with none of these fields shows just the photo.
  side?: 'left' | 'right'; // defaults to 'right'; poster and editorial are centred and ignore it
  tone?: 'dark' | 'light'; // defaults to 'dark'
  badge?: string;
  headline?: string;
  line1?: string;
  line2?: string;
  highlight?: string;
  priceLabel?: string;
  price?: number; // in ₹
  priceSuffix?: string; // defaults to 'pp'
  offer?: string;
  cta?: string;
  terms?: boolean; // defaults to true when price is set
};

// Banner artwork lives in public/images/deals at a 2.45:1 ratio (recommended 2880 × 1176px).
// These are openly licensed preview photos, credited at /credits via the deal_* entries in data/images.json.
export const deals: Deal[] = [
  {
    id: 'maldives',
    image: '/optimized/images/deals/maldives-water-villas-aerial.jpg',
    alt: 'Maldives overwater villas — holidays from ₹89,900 per person',
    href: '/tour-packages?q=Maldives',
    layout: 'split',
    side: 'right',
    tone: 'light',
    badge: 'Visit Maldives',
    headline: 'Maldives,',
    line1: 'Overwater Villas &',
    line2: 'Island Escapes!',
    highlight: 'Honeymoon Special',
    priceLabel: 'Holidays Starting @',
    price: 89900,
    offer: 'Free sunset cruise on stays of 4+ nights',
  },
  {
    id: 'japan',
    image: '/optimized/images/deals/japan-mount-fuji-cherry-blossom.jpg',
    alt: 'Mt Fuji with cherry blossoms — Japan packages from ₹1,89,500 per person',
    href: '/tour-packages?q=Japan',
    layout: 'editorial',
    tone: 'light',
    badge: 'Japan 2027',
    headline: 'Japan,',
    line1: 'Cherry Blossom &',
    line2: 'Mt Fuji Tours',
    priceLabel: 'Packages Starting @',
    price: 189500,
    offer: 'Visa assistance included · Spring departures open',
    cta: 'Book Now',
  },
  {
    id: 'bali',
    image: '/optimized/images/deals/bali-ubud-rice-terraces.jpg',
    alt: 'Bali rice terraces — holidays from ₹38,900 per person',
    href: '/tour-packages?q=Bali',
    layout: 'poster',
    tone: 'dark',
    badge: 'Island of the Gods',
    headline: 'Bali,',
    line1: 'Rice Terraces &',
    line2: 'Temple Trails',
    highlight: 'Buy 1 Get 1 Free',
    priceLabel: 'Holidays Starting @',
    price: 38900,
  },
  {
    id: 'vietnam',
    image: '/optimized/images/deals/vietnam-ha-long-bay-panorama.jpg',
    alt: 'Ha Long Bay limestone islands — Vietnam holidays from ₹46,700 per person',
    href: '/tour-packages?q=Vietnam',
    layout: 'stacked',
    side: 'right',
    tone: 'light',
    badge: 'Vietnam',
    headline: 'Ha Long Bay,',
    line1: 'Overnight Cruise in',
    line2: "Vietnam's Wonder",
    priceLabel: 'Holidays Starting @',
    price: 46700,
    offer: 'Up to ₹10,000 instant discount with code VIETNAM10',
    cta: 'Book Now',
  },
  {
    id: 'dubai',
    image: '/optimized/images/deals/dubai-marina-skyline.jpg',
    alt: 'Dubai Marina skyline — Dubai holidays from ₹42,600 per person',
    href: '/tour-packages?q=Dubai',
    layout: 'split',
    side: 'left',
    tone: 'dark',
    badge: 'Dubai',
    headline: 'Dubai,',
    line1: 'City of',
    line2: 'Record Breakers',
    highlight: 'Visa + Transfers Included',
    priceLabel: 'Holidays Starting @',
    price: 42600,
  },
  {
    id: 'thailand',
    image: '/optimized/images/deals/thailand-phang-nga-bay-lagoon.jpg',
    alt: 'Limestone cliffs and an emerald lagoon in southern Thailand — Krabi holidays from ₹32,400 per person',
    href: '/destinations/thailand',
    layout: 'stacked',
    side: 'left',
    tone: 'dark',
    badge: 'Amazing Thailand',
    headline: 'Krabi,',
    line1: "Thailand's",
    line2: 'Island Paradise',
    highlight: 'Free Phi Phi Island Tour',
    priceLabel: 'Holidays Starting @',
    price: 32400,
    offer: 'Up to ₹15,000 instant discount on credit cards',
  },
];
