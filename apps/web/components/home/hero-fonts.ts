import { Cormorant_Garamond, El_Messiri, Outfit, Reem_Kufi, Shippori_Mincho } from 'next/font/google';
import type { HeroCopy } from '@/lib/content';

// The homepage hero's per-slide headline fonts (lib/content.ts heroSlides `copy.font`): latin only, the one weight each
// headline uses. Not preloaded: the home page ships the @font-face rules, and HeroClient asks for a slide's font just
// before that slide moves in (and waits for it), so only fonts actually shown are fetched. next/font gives each a
// size-adjusted fallback, so nothing shifts if a font is late. Only the headline uses them; the label, the link and the
// rest of the hero keep the site's fonts.
const shippori = Shippori_Mincho({ weight: '600', subsets: ['latin'], display: 'swap', preload: false });
const cormorant = Cormorant_Garamond({ weight: '500', subsets: ['latin'], display: 'swap', preload: false });
const reemKufi = Reem_Kufi({ weight: '500', subsets: ['latin'], display: 'swap', preload: false });
const outfit = Outfit({ weight: '500', subsets: ['latin'], display: 'swap', preload: false });
const elMessiri = El_Messiri({ weight: '600', subsets: ['latin'], display: 'swap', preload: false });

/** Each key's CSS font-family and weight. Marcellus (the brand headline font) is the site's own, from app/layout.tsx. */
export const HERO_FONTS: Record<HeroCopy['font'], { family: string; weight: number }> = {
  marcellus: { family: 'var(--font-marcellus), Georgia, serif', weight: 400 },
  shippori: { family: shippori.style.fontFamily, weight: 600 },
  cormorant: { family: cormorant.style.fontFamily, weight: 500 },
  reemKufi: { family: reemKufi.style.fontFamily, weight: 500 },
  outfit: { family: outfit.style.fontFamily, weight: 500 },
  elMessiri: { family: elMessiri.style.fontFamily, weight: 600 },
};
