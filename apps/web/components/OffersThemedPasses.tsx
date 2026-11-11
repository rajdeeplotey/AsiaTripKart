import fs from 'node:fs';
import path from 'node:path';
import { Bebas_Neue, Fredoka, Great_Vibes, JetBrains_Mono } from 'next/font/google';
import type { Offer } from '@/data/offers';
import { OffersThemedPassesView } from './OffersThemedPassesView';
import { playfairItalic } from './home/trending-fonts';

// Playfair Display, Poppins and Barlow Condensed are already loaded site-wide (app/layout.tsx); these four are only used here.
const fredoka = Fredoka({ subsets: ['latin'], weight: ['700'], variable: '--otp-fredoka', display: 'swap' });
const greatVibes = Great_Vibes({ subsets: ['latin'], weight: ['400'], variable: '--otp-script', display: 'swap' });
const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['400', '700'], variable: '--otp-mono', display: 'swap' });
const bebas = Bebas_Neue({ subsets: ['latin'], weight: ['400'], variable: '--otp-bebas', display: 'swap' });

/** Photos and bank logos are supplied separately; anything not yet in public/ falls back (gradient or the bank's name). */
const inPublic = (src: string) => fs.existsSync(path.join(process.cwd(), 'public', src));

type Props = { offers: Offer[]; title: string; accent?: string; subtitle?: string; viewAllHref?: string };

export function OffersThemedPasses({ offers, ...rest }: Props) {
  const files = offers.flatMap((o) => [o.image, o.bank?.logo.src, ...(o.partners ?? []).map((p) => p.logo.src)]).filter((f): f is string => !!f);
  const available = [...new Set(files)].filter(inPublic);
  return (
    <OffersThemedPassesView
      {...rest}
      offers={offers}
      available={available}
      fontClass={`${fredoka.variable} ${greatVibes.variable} ${mono.variable} ${bebas.variable} ${playfairItalic.variable}`}
    />
  );
}
