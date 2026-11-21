import { Zen_Kaku_Gothic_New } from 'next/font/google';
import type { DestinationConfig } from '@/data/destinations/types';
import s from './listing/listing.module.css';

// A destination's theme (DestinationConfig.theme): colours and a typeface for the page content below the hero and the
// facts strip. Only a themed destination uses this; every other page keeps the site's tokens and fonts exactly.

// Zen Kaku Gothic New (Japan). Not preloaded: the @font-face rules ship with the destination route, but a browser only
// downloads the files on a page that uses the font, so other destinations fetch nothing extra.
const zenKaku = Zen_Kaku_Gothic_New({ weight: ['400', '500', '700'], subsets: ['latin'], display: 'swap', preload: false, variable: '--dest-font' });
const FONTS = { 'zen-kaku-gothic-new': zenKaku } as const;

/** What the themed wrapper (and dialogs opened from it, which render in a portal) carry: a class and CSS variables. */
export type ThemeScope = { className: string; style: Record<string, string> };

/**
 * The theme as the site's own tokens, redefined on the wrapper, so every module below it (buttons, chips, cards, the
 * quote form, the section bar) picks the theme up with no per-component colour. Colours with a fixed meaning (the
 * best-time months and legend, discount badges, ratings, success and error messages) are pinned back in the CSS.
 *   --dest-theme-*      the raw theme colours, for the few rules that need them by name
 *   --dest-badge-*      the "Trending" style badge on trip cards
 *   --dest-cta-*        buttons that sit on coloured blocks ("Start building")
 *   --dest-nav-*        the section bar's text and active marker
 */
export function themeScope(config: DestinationConfig): ThemeScope | null {
  const t = config.theme;
  if (!t) return null;
  const font = t.font ? FONTS[t.font] : null;
  const style: Record<string, string> = {
    '--dest-theme-primary': t.primary,
    '--dest-theme-primary-dark': t.primaryDark,
    '--dest-theme-accent': t.accent,
    '--dest-theme-accent-ink': t.accentInk,
    '--dest-theme-tint': t.tint,
    '--dest-theme-on-primary': t.onPrimary,
    // the site's tokens
    '--brand-primary': t.primaryDark,
    '--brand-primary-600': t.primary,
    '--brand-primary-800': t.primary,
    '--brand-primary-50': t.tint,
    '--brand-gold': t.accent,
    '--brand-accent-text': t.primary,
    '--focus-ring': t.primary,
    // the destination accent (kickers, heading words, icons): primary on cream, accent on dark; no heading motif
    '--dest-accent': t.primary,
    '--dest-accent-dark': t.accent,
    '--dest-motif': 'none',
    '--dest-badge-bg': t.accent,
    '--dest-badge-ink': t.accentInk,
    '--dest-cta-bg': t.accent,
    '--dest-cta-hover': `color-mix(in srgb, ${t.accent} 82%, #fff)`,
    '--dest-cta-ink': t.accentInk,
    '--dest-nav-ink': t.primary,
    '--dest-nav-marker': t.primary,
    // Japanese characters used as decoration: a mincho (serif) face from the system.
    '--dest-font-jp': "'Yu Mincho', YuMincho, 'Hiragino Mincho ProN', 'Noto Serif CJK JP', 'Noto Serif JP', serif",
  };
  if (font) {
    style['--aj-sans'] = 'var(--dest-font)';
    style['--font-playfair'] = 'var(--dest-font)';
    style['--font-body'] = 'var(--dest-font)';
    style['--font-display'] = 'var(--dest-font)';
  }
  return { className: `${s.themed}${font ? ` ${font.variable}` : ''}`, style };
}
