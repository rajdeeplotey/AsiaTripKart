import { Poppins } from 'next/font/google';

// The layout loads Poppins 400–700. The "Handpicked Asia Deals" heading needs the real light (300) and extra-bold (800)
// cuts, so they are loaded here for that heading alone.
export const poppinsLightBold = Poppins({ subsets: ['latin'], weight: ['300', '800'], variable: '--hd-poppins', display: 'swap' });
