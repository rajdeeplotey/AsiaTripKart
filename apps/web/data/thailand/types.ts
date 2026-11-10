import type IMAGES from './images.json';

/** Key of a photo in data/thailand/images.json (made by scripts/thailand-images.mjs). */
export type ImageKey = keyof typeof IMAGES;

/** Places packages stay in. Positions for the maps are in data/thailand/map.json (scripts/generate-thailand-map.mjs). */
export type City = 'Bangkok' | 'Pattaya' | 'Phuket' | 'Krabi' | 'Phi Phi' | 'Chiang Mai' | 'Koh Samui';

/** Quick-access chips and the "Trip style" filter. */
export type TripStyle = 'honeymoon' | 'family' | 'group' | 'customisable' | 'island-hopping' | 'budget' | 'luxury' | 'festival';

export type TripType = 'Group' | 'Private' | 'Customisable';
export type Tier = 'standard' | 'premium' | 'luxury';
export type RoomType = 'twin' | 'triple' | 'single';
export type Meal = 'Breakfast' | 'Lunch' | 'Dinner';

/** What the package price covers. Flights are never sold, so they are not a flag: the UI always says "Flights: optional". */
export type InclusionKey = 'hotels' | 'sightseeing' | 'transfers' | 'meals' | 'visa' | 'tourManager';

/** Shown on cards only when present in the data. Never derived or invented. */
export type Badge = 'Most booked' | 'Best seller' | 'Honeymoon pick' | 'New';

export type Sight = { name: string; description: string; image?: ImageKey };

export type ItineraryDay = {
  day: number;
  /** Short title for the day timeline, e.g. "Arrive Bangkok". */
  title: string;
  /** Where the day is spent (the pin). The hotel shown for the day is this city's hotel in the chosen tier. */
  location: City;
  description: string;
  transfer?: string;
  sightseeing: Sight[];
  meals: Meal[];
  note?: string;
  /** false on the departure day (no hotel that night). */
  overnight?: boolean;
};

export type Hotel = { city: City; name: string; stars: 3 | 4 | 5; nights: number };

/** Per-person prices in INR for one hotel tier. */
export type TierPrices = { twin: number; triple?: number; single?: number; childWithBed?: number; childNoBed?: number };

export type Departures =
  | { kind: 'daily' }
  /** Fixed departure dates (YYYY-MM-DD); `prices` overrides the twin-sharing price of the default tier for a date. */
  | { kind: 'fixed'; dates: string[]; prices?: Record<string, number> };

export type InfoSection = { title: string; items: string[] };

export type Package = {
  slug: string;
  title: string;
  /** How many words at the end of the title are set in the italic orange accent on the detail hero. */
  accentWords: number;
  /** Kicker on the detail hero, e.g. "Honeymoon · Island hopping". */
  category: string;
  styles: TripStyle[];
  tripType: TripType;
  groupSize?: string;
  nights: number;
  days: number;
  cities: { name: City; nights: number }[];
  /** 1–2 lines for cards. */
  description: string;
  /** 2-line intro under the detail H1. */
  intro: string;
  /** "What makes this trip special". Place names in [[double brackets]] open an info popover. */
  overview: string;
  highlights: { icon: 'boat' | 'temple' | 'villa' | 'food' | 'elephant' | 'beach' | 'city' | 'festival' | 'sunset' | 'shopping'; text: string }[];
  images: ImageKey[];
  inclusions: Record<InclusionKey, boolean>;
  itinerary: ItineraryDay[];
  included: string[];
  notIncluded: string[];
  addOns: { title: string; detail: string; fromPrice?: number }[];
  /** Tiers that exist for this package, with their hotels. A tier missing here is not offered. */
  hotelsByTier: Partial<Record<Tier, Hotel[]>>;
  pricesByTier: Partial<Record<Tier, TierPrices>>;
  defaultTier: Tier;
  /** Real discount in percent on the listed price (shown as strikethrough + "X% OFF"). Omit when there is none. */
  discountPct?: number;
  taxes: 'included' | 'extra';
  departures: Departures;
  badge?: Badge;
  /** Only from real reviews. Leave undefined until verified reviews exist: the UI then hides every rating. */
  rating?: number;
  reviewCount?: number;
  /** Lower = more popular. Used only for the "Most popular" sort, never shown. */
  popularity: number;
  faq: { q: string; a: string }[];
  /** Package-specific notes added to "Things to note" (the shared policies are in config.ts). */
  thingsToNote: string[];
};
