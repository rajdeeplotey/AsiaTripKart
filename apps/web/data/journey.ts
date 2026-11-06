// The homepage route story: home city + the destinations people fly through while scrolling.
// ⚠ Flight times, visa notes and prices are EXAMPLES. Confirm before launch: visa rules change often.
// TODO verify before launch: flight times, visa notes and prices below are examples, not confirmed.

export interface JourneyStop {
  id: string;
  name: string;
  country: string;
  lon: number;
  lat: number;
  image: string;
  video?: string;         // optional short silent loop (e.g. 4–6s from Google Flow, mp4/webm, ~1–2 MB). Shown instead of the photo.
  utcOffset: number;      // hours, for the live local clock
  tagline: string;
  places: string[];       // popular places (shown as chips + pins)
  flight: string;         // typical non-stop time from Delhi (EXAMPLE: verify before launch)
  timeDiff: string;       // vs IST
  visa: string;           // for Indian passport holders (verify)
  currency: string;
  bestMonths: number[];   // 1–12
  priceFrom: number;      // ₹ per person
  href: string;
}

export const ORIGIN = { name: 'New Delhi', lon: 77.1, lat: 28.56 };   // Indira Gandhi International (DEL)

export const STOPS: JourneyStop[] = [
  { id: 'dubai', utcOffset: 4, name: 'Dubai', country: 'United Arab Emirates', lon: 55.3, lat: 25.2, image: '/images/deals/dubai.jpg',
    tagline: 'Skyline nights, desert dunes and the world’s tallest views.',
    places: ['Burj Khalifa', 'Desert Safari', 'Dubai Marina'], flight: '3h 30m', timeDiff: '1h 30m behind', visa: 'e-Visa', currency: 'AED',
    bestMonths: [11, 12, 1, 2, 3], priceFrom: 42600, href: '/packages?destination=dubai' },
  { id: 'maldives', utcOffset: 5, name: 'Maldives', country: 'Maldives', lon: 73.5, lat: 4.2, image: '/images/deals/maldives.jpg',
    tagline: 'Water villas over a lagoon that glows turquoise.',
    places: ['Malé Atolls', 'Sandbank picnics', 'Coral reefs'], flight: '4h 05m', timeDiff: '30m behind', visa: 'Free on arrival', currency: 'MVR / USD',
    bestMonths: [11, 12, 1, 2, 3, 4], priceFrom: 89900, href: '/packages?destination=maldives' },
  { id: 'thailand', utcOffset: 7, name: 'Thailand', country: 'Thailand', lon: 100.5, lat: 13.75, image: '/images/deals/thailand.jpg',
    tagline: 'Island hopping, street food and limestone bays.',
    places: ['Phi Phi Islands', 'Krabi', 'Bangkok'], flight: '4h 15m', timeDiff: '1h 30m ahead', visa: 'Visa-free*', currency: 'THB',
    bestMonths: [11, 12, 1, 2], priceFrom: 32400, href: '/packages?destination=thailand' },
  { id: 'vietnam', utcOffset: 7, name: 'Vietnam', country: 'Vietnam', lon: 107.05, lat: 20.95, image: '/images/deals/vietnam.jpg',
    tagline: 'Sleep on Ha Long Bay, wake up to emerald islands.',
    places: ['Ha Long Bay', 'Hoi An', 'Hanoi Old Quarter'], flight: '4h 30m', timeDiff: '1h 30m ahead', visa: 'e-Visa', currency: 'VND',
    bestMonths: [10, 11, 12, 3, 4], priceFrom: 46700, href: '/packages?destination=vietnam' },
  { id: 'bali', utcOffset: 8, name: 'Bali', country: 'Indonesia', lon: 115.2, lat: -8.65, image: '/images/deals/bali.jpg',
    tagline: 'Rice terraces, temples and slow golden sunsets.',
    places: ['Ubud', 'Uluwatu Temple', 'Nusa Penida'], flight: '8h 10m', timeDiff: '2h 30m ahead', visa: 'Visa on arrival', currency: 'IDR',
    bestMonths: [4, 5, 6, 7, 8, 9, 10], priceFrom: 38900, href: '/packages?destination=bali' },
  { id: 'japan', utcOffset: 9, name: 'Japan', country: 'Japan', lon: 139.7, lat: 35.7, image: '/images/deals/japan.jpg',
    tagline: 'Cherry blossoms, Mt Fuji and neon-lit Tokyo.',
    places: ['Mt Fuji', 'Kyoto', 'Tokyo'], flight: '7h 50m', timeDiff: '3h 30m ahead', visa: 'e-Visa', currency: 'JPY',
    bestMonths: [3, 4, 5, 10, 11], priceFrom: 189500, href: '/packages?destination=japan' },
];
