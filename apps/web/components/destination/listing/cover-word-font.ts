import { Anton } from 'next/font/google';

// Anton: the big word set in a cover photo's sky (hero.poster.word; Kerala). Latin, its one weight (400). Not preloaded:
// the @font-face rule ships with the destination route, but a browser only downloads the file on a page that shows a
// cover word, so other destinations fetch nothing extra. display 'block', not 'swap': the word is centred decoration,
// so with 'swap' every letter slid sideways when Anton replaced the fallback (a layout shift of 0.037 at 1440px); with
// 'block' it stays invisible for that moment and then appears once, in place.
export const anton = Anton({ weight: '400', subsets: ['latin'], display: 'block', preload: false });
