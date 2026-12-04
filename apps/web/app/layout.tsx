import type { Metadata, Viewport } from 'next';
import { Barlow_Condensed, Cinzel_Decorative, Cormorant_Garamond, DM_Serif_Display, Josefin_Sans, Manrope, Marcellus, Playfair_Display, Plus_Jakarta_Sans, Poppins } from 'next/font/google';
import { Header } from '@/components/header/Header';
import { MobileTabBar } from '@/components/header/MobileTabBar';
import { Footer } from '@/components/Footer';
import { NearScreenImages } from '@/components/NearScreenImages';
// The site's one mobile stylesheet (sizes below 1024px; docs/mobile-rules.md), before globals.css as on the full site.
import '@/styles/mobile.css';
import './globals.css';

const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair', display: 'swap' });
const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta', display: 'swap' });
const marcellus = Marcellus({ subsets: ['latin'], weight: ['400'], variable: '--font-marcellus', display: 'swap' });
const manrope = Manrope({ subsets: ['latin'], variable: '--font-manrope', display: 'swap' });
const cormorant = Cormorant_Garamond({ subsets: ['latin'], weight: ['700'], variable: '--font-cormorant', display: 'swap' });
const barlowCondensed = Barlow_Condensed({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], variable: '--hd-condensed', display: 'swap' });
const dmSerif = DM_Serif_Display({ subsets: ['latin'], weight: ['400'], variable: '--hd-serif', display: 'swap' });
const cinzelDecorative = Cinzel_Decorative({ subsets: ['latin'], weight: ['700'], variable: '--hd-deco', display: 'swap' });
const josefin = Josefin_Sans({ subsets: ['latin'], weight: ['300', '400', '600', '700'], variable: '--hd-sans', display: 'swap' });
// Poppins: body type for the Offers, Best Sellers and Trending sections (as --aj-sans, the name it had when the Asia Journey section introduced it)
const poppins = Poppins({ subsets: ['latin'], weight: ['400', '500', '600', '700'], style: ['normal', 'italic'], variable: '--aj-sans', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL('http://localhost:3000'),
  title: { default: 'AsiaTripKart | Tour Packages, Holidays & Things To Do Across Asia', template: '%s | AsiaTripKart' },
  description:
    'Handcrafted holiday packages, honeymoons, group tours and things to do across 48 Asian countries. Local experts, no hidden costs and 24×7 on-trip support.',
  robots: { index: false, follow: false }, // dev preview
};

export const viewport: Viewport = { themeColor: '#0F6B5C' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${playfair.variable} ${jakarta.variable} ${marcellus.variable} ${manrope.variable} ${cormorant.variable} ${barlowCondensed.variable} ${dmSerif.variable} ${cinzelDecorative.variable} ${josefin.variable} ${poppins.variable}`}>
      <body className="pb-16 lg:pb-0">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-toast focus:rounded-pill focus:bg-surface focus:px-4 focus:py-2">
          Skip to content
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <MobileTabBar />
        {/* Lazy photos start loading about 1.5 screens ahead, once the page is idle (components/NearScreenImages). */}
        <NearScreenImages />
      </body>      
    </html>
  );
}
 


        

 