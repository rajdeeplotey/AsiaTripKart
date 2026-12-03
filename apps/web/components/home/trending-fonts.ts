import { Be_Vietnam_Pro, Playfair_Display } from 'next/font/google';

// The layout loads Playfair Display upright only; the real italic 700 is loaded here. Used by the Offers section's
// heading (components/OffersThemedPasses.tsx); this section's heading no longer uses it.
export const playfairItalic = Playfair_Display({ subsets: ['latin'], weight: ['700'], style: ['italic'], variable: '--td-serif-italic', display: 'swap' });

// This section's heading, "Where travellers are heading": Be Vietnam Pro 600, the clean sans of the Vietnam page
// (components/destination/theme.ts loads its own instance there and doesn't export it). next/font gives it a
// size-matched fallback, so nothing moves when it swaps in. The same instance sets the Travel by theme row's text
// (travel-by-theme/ThemeRow.tsx, 500 and 600), so the family is loaded once for both.
export const headingSans = Be_Vietnam_Pro({ subsets: ['latin'], weight: ['500', '600'], display: 'swap', variable: '--td-heading-font' });
