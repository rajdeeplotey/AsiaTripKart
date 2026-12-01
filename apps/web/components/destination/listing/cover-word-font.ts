import { Anton } from 'next/font/google';

// Anton: the big word set in a cover photo's sky (hero.poster.word; Kerala). Latin, its one weight (400). Not preloaded:
// the @font-face rule ships with the destination route, but a browser only downloads the file on a page that shows a
// cover word, so other destinations fetch nothing extra.
export const anton = Anton({ weight: '400', subsets: ['latin'], display: 'swap', preload: false });
