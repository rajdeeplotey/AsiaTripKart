import {
  Bebas_Neue,
  Black_Han_Sans,
  Chonburi,
  Cinzel,
  Cinzel_Decorative,
  Kaushan_Script,
  Lobster,
  Pacifico,
  Reem_Kufi,
  Righteous,
  Rozha_One,
  Shojumaru,
} from 'next/font/google';

// Lettering for the destination names on the "Where travellers are heading" cards, one font per landmark.
// Only the weights used are loaded. The browser downloads a font only when a card that uses it is on screen; the fonts of
// the Thailand, Vietnam, Bali, Dubai and Singapore cards (opening "Trending" tab) are also preloaded.
// next/font adds a size-adjusted local fallback for each, so swapping in the real font doesn't shift the layout.
const chonburi = Chonburi({ subsets: ['latin'], display: 'swap', weight: '400', variable: '--tn-chonburi' });
const lobster = Lobster({ subsets: ['latin'], display: 'swap', weight: '400', variable: '--tn-lobster' });
const bebas = Bebas_Neue({ subsets: ['latin'], display: 'swap', weight: '400', variable: '--tn-bebas' });
const righteous = Righteous({ subsets: ['latin'], display: 'swap', weight: '400', variable: '--tn-righteous', preload: false });
const kaushan = Kaushan_Script({ subsets: ['latin'], display: 'swap', weight: '400', variable: '--tn-kaushan' });
const shojumaru = Shojumaru({ subsets: ['latin'], display: 'swap', weight: '400', variable: '--tn-shojumaru', preload: false });
const reemKufi = Reem_Kufi({ subsets: ['latin'], display: 'swap', weight: '700', variable: '--tn-reem-kufi' });
const pacifico = Pacifico({ subsets: ['latin'], display: 'swap', weight: '400', variable: '--tn-pacifico', preload: false });
const cinzel = Cinzel({ subsets: ['latin'], display: 'swap', weight: '700', variable: '--tn-cinzel', preload: false });
const cinzelDeco = Cinzel_Decorative({ subsets: ['latin'], display: 'swap', weight: '700', variable: '--tn-cinzel-deco', preload: false });
const rozha = Rozha_One({ subsets: ['latin'], display: 'swap', weight: '400', variable: '--tn-rozha', preload: false });
const blackHan = Black_Han_Sans({ subsets: ['latin'], display: 'swap', weight: '400', variable: '--tn-black-han', preload: false });

export const NAME_FONTS = {
  chonburi, lobster, bebas, righteous, kaushan, shojumaru, reemKufi, pacifico, cinzel, cinzelDeco, rozha, blackHan,
} as const;

export type NameFont = keyof typeof NAME_FONTS;

const VARS: Record<NameFont, string> = {
  chonburi: '--tn-chonburi', lobster: '--tn-lobster', bebas: '--tn-bebas', righteous: '--tn-righteous', kaushan: '--tn-kaushan',
  shojumaru: '--tn-shojumaru', reemKufi: '--tn-reem-kufi', pacifico: '--tn-pacifico', cinzel: '--tn-cinzel',
  cinzelDeco: '--tn-cinzel-deco', rozha: '--tn-rozha', blackHan: '--tn-black-han',
};

/** For one card's name: the class that defines its --tn-* variable, and the font-family that reads it. */
export function nameFont(key: NameFont) {
  return { className: NAME_FONTS[key].variable, fontFamily: `var(${VARS[key]})` };
}
