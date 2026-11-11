import { Playfair_Display } from 'next/font/google';

// The layout loads Playfair Display upright only; the trending heading's "heading" word needs the real italic 700
// (not a browser-slanted copy), so it is loaded here for this section alone.
export const playfairItalic = Playfair_Display({ subsets: ['latin'], weight: ['700'], style: ['italic'], variable: '--td-serif-italic', display: 'swap' });
