import { Be_Vietnam_Pro, Lexend, Outfit, Philosopher, Plus_Jakarta_Sans, Reem_Kufi, Sarabun, Tenor_Sans, Zen_Kaku_Gothic_New } from 'next/font/google';
import type { DestinationConfig, DestinationTheme } from '@/data/destinations/types';
import s from './listing/listing.module.css';

// A destination's theme (DestinationConfig.theme): colours and a typeface for the page content below the hero and the
// facts strip (or the whole page, theme.cover). Only a themed destination uses this; every other page keeps the site's
// tokens and fonts exactly.

// Zen Kaku Gothic New (Japan) and Reem Kufi (Dubai's headings). Not preloaded: the @font-face rules ship with the
// destination route, but a browser only downloads the files on a page that uses the font, so other destinations fetch
// nothing extra.
const zenKaku = Zen_Kaku_Gothic_New({ weight: ['400', '500', '700'], subsets: ['latin'], display: 'swap', preload: false, variable: '--dest-font' });
const reemKufi = Reem_Kufi({ weight: ['500', '600', '700'], subsets: ['latin'], display: 'swap', preload: false, variable: '--dest-heading-font' });
const FONTS = { 'zen-kaku-gothic-new': zenKaku } as const;
// Sarabun: Thailand's headings (a Thai typeface family; latin subset).
const sarabun = Sarabun({ weight: ['500', '600', '700'], subsets: ['latin'], display: 'swap', preload: false, variable: '--dest-heading-font' });
// Be Vietnam Pro: Vietnam's headings (latin subset).
const beVietnamPro = Be_Vietnam_Pro({ weight: ['500', '600', '700'], subsets: ['latin'], display: 'swap', preload: false, variable: '--dest-heading-font' });
// Philosopher: Bali's headings, 700, with its true italic for the accent words (latin subset).
const philosopher = Philosopher({ weight: ['400', '700'], style: ['normal', 'italic'], subsets: ['latin'], display: 'swap', preload: false, variable: '--dest-heading-font' });
// Tenor Sans: the Maldives' headings; one weight (400), no italic (latin subset).
const tenorSans = Tenor_Sans({ weight: '400', subsets: ['latin'], display: 'swap', preload: false, variable: '--dest-heading-font' });
// Plus Jakarta Sans: Singapore's headings, 600, upright (latin subset).
const plusJakartaSans = Plus_Jakarta_Sans({ weight: ['500', '600', '700'], subsets: ['latin'], display: 'swap', preload: false, variable: '--dest-heading-font' });
// Lexend: Malaysia's headings, 500, upright, about 6% smaller than the serif (it is wide; latin subset).
const lexend = Lexend({ weight: ['400', '500', '600'], subsets: ['latin'], display: 'swap', preload: false, variable: '--dest-heading-font' });
// Outfit: Sri Lanka's headings, 500, upright (latin subset). Its own instance: the homepage hero's (components/home/
// hero-fonts.ts) loads weight 500 only, without a CSS variable, and is not exported.
const outfit = Outfit({ weight: ['400', '500', '600'], subsets: ['latin'], display: 'swap', preload: false, variable: '--dest-heading-font' });
const HEADING_FONTS = { 'reem-kufi': reemKufi, sarabun, 'be-vietnam-pro': beVietnamPro, philosopher, 'tenor-sans': tenorSans, 'plus-jakarta-sans': plusJakartaSans, lexend, outfit } as const;

/** What the themed wrapper (and dialogs opened from it, which render in a portal) carry: a class, CSS variables and
 *  data attributes (data-dest-ornament for the star ornaments and pointed arches, data-dest-heading for a heading face). */
export type ThemeScope = { className: string; style: Record<string, string>; attrs: Record<string, string> };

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
  const heading = t.headingFont ? HEADING_FONTS[t.headingFont] : null;
  const style: Record<string, string> = {
    '--dest-theme-primary': t.primary,
    '--dest-theme-primary-dark': t.primaryDark,
    '--dest-theme-accent': t.accent,
    '--dest-theme-accent-ink': t.accentInk,
    '--dest-theme-tint': t.tint,
    '--dest-theme-tint-line': t.tintLine ?? t.accent,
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
  if (t.pageBg) style['--surface-warm'] = t.pageBg;
  // theme.textPrimary (Malaysia): small primary-coloured text in a darker shade (eyebrows, labels, the section bar).
  if (t.textPrimary) { style['--dest-theme-text'] = t.textPrimary; style['--dest-nav-ink'] = t.textPrimary; }
  // theme.headingAccent (Sri Lanka): the heading accent words (and the eyebrows' default) in this colour, not the primary.
  if (t.headingAccent) style['--dest-accent'] = t.headingAccent;
  // theme.whiteAccent (Malaysia): a white accent would vanish on light backgrounds, so the site's gold there (borders,
  // rings) becomes the tint line; badges are primaryDark with white text; the white buttons on the blocks hover to the
  // tint. The block rules themselves key on data-dest-accent='white' (listing, build, ui and quote CSS).
  if (t.whiteAccent) {
    style['--brand-gold'] = t.tintLine ?? t.tint;
    style['--dest-badge-bg'] = t.primaryDark;
    style['--dest-badge-ink'] = t.onPrimary;
    style['--dest-cta-hover'] = t.tint;
  }
  if (font) {
    style['--aj-sans'] = 'var(--dest-font)';
    style['--font-playfair'] = 'var(--dest-font)';
    style['--font-body'] = 'var(--dest-font)';
    style['--font-display'] = 'var(--dest-font)';
  }
  // A heading face: only the display families change (headings use them); the text, buttons and forms keep the sans.
  if (heading) {
    style['--font-playfair'] = 'var(--dest-heading-font)';
    style['--font-display'] = 'var(--dest-heading-font)';
  }
  // A standard-layout theme (Thailand) recolours the page and changes the heading face only: its own wrapper class
  // (no themed-page shapes or type), main and muted text colours, and a data attribute for its few own rules.
  const standard = t.layout === 'standard';
  // Main text: the token in both its forms (Tailwind's rgb() one and the plain one some modules use), and the wrapper's
  // own colour, so text that only inherits (from the page root, which sits outside the wrapper) takes the theme's ink.
  if (standard && t.ink) { style['--ink-900-rgb'] = rgbTriplet(t.ink); style['--ink-900'] = t.ink; style.color = t.ink; }
  if (standard && t.muted) { style['--ink-600'] = t.muted; style['--ink-500'] = t.muted; }
  if (standard && t.line) style['--line'] = t.line;
  const attrs: Record<string, string> = {};
  if (standard) attrs['data-dest-layout'] = 'standard';
  if (standard && t.factsInPrimary) attrs['data-dest-facts'] = 'primary';
  if (standard && t.emptyInTintLine) attrs['data-dest-empty'] = 'tint-line';
  if (t.whiteAccent) attrs['data-dest-accent'] = 'white';
  if (t.textPrimary) attrs['data-dest-text'] = 'dark';
  if (t.ornament) attrs['data-dest-ornament'] = t.ornament;
  // Its value names the face (CSS that only checks for the attribute is unaffected; a page may tune one heading by it).
  if (heading && t.headingFont) attrs['data-dest-heading'] = t.headingFont;
  const fonts = [font?.variable, heading?.variable].filter(Boolean).join(' ');
  return { className: `${standard ? s.recolour : s.themed}${fonts ? ` ${fonts}` : ''}`, style, attrs };
}

/** "#2A1B1E" → "42 27 30" (the site's --ink-900-rgb form). */
function rgbTriplet(hex: string) {
  const n = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16)).join(' ');
}

/** The page root's own style for a themed destination: its background (theme.pageBg). */
export function themePageStyle(config: DestinationConfig): Record<string, string> | undefined {
  return config.theme?.pageBg ? { '--surface-warm': config.theme.pageBg } : undefined;
}

/**
 * The theme of a trip page and its booking pages (components/trip-page), from the trip's destination config: the same
 * theme data and font instances as the destination page, but only what a trip page uses. The site's tokens are
 * redefined (buttons, steppers, chips, focus rings and the quote form recolour with no per-component colour); the
 * site's gold (hairlines, rings, card borders) becomes the tint line, so the accent shows only where a trip page asks
 * for it (the badge on related-trip cards); headings get the destination's heading face (Japan: its theme face) through
 * --trip-heading-font, while body text, buttons and forms keep the site's sans. Page background, main and muted text and
 * hairlines are the destination page's own (its theme's values where it sets them, else the site's). A destination
 * with its own trip-page colours (config.tripColours, Thailand) uses those instead of its theme's colours, keeping the
 * theme's heading face. A destination with neither returns null: the page keeps the site's default theme.
 */
export function tripTheme(config: DestinationConfig): ThemeScope | null {
  const theme = config.theme;
  const own = config.tripColours;
  if (!theme && !own) return null;
  // The trip-page colours replace all the theme's colour settings (its small-text and accent-word shades too); only
  // the heading face is taken from the theme.
  const t: DestinationTheme = own
    ? { ...own, onPrimary: own.onPrimary ?? '#FFFFFF', headingFont: theme?.headingFont, font: theme?.font }
    : theme!;
  const heading = t.headingFont ? HEADING_FONTS[t.headingFont] : t.font ? FONTS[t.font] : null;
  const style: Record<string, string> = {
    '--dest-theme-primary': t.primary,
    '--dest-theme-primary-dark': t.primaryDark,
    '--dest-theme-accent': t.accent,
    '--dest-theme-accent-ink': t.accentInk,
    '--dest-theme-tint': t.tint,
    '--dest-theme-tint-line': t.tintLine ?? t.tint,
    '--dest-theme-on-primary': t.onPrimary,
    // Small primary-coloured text (labels, links, "Day 1") in the destination's darker text shade where it has one.
    '--dest-theme-text': t.textPrimary ?? t.primary,
    '--brand-primary': t.primaryDark,
    '--brand-primary-600': t.primary,
    '--brand-primary-800': t.primary,
    '--brand-primary-50': t.tint,
    '--brand-gold': t.tintLine ?? t.tint,
    '--brand-accent-text': t.textPrimary ?? t.primary,
    '--focus-ring': t.primary,
    '--dest-accent': t.headingAccent ?? t.primary,
    '--dest-accent-dark': t.accent,
    '--dest-motif': 'none',
    '--dest-badge-bg': t.accent,
    '--dest-badge-ink': t.accentInk,
    '--dest-cta-bg': t.primary,
    '--dest-cta-ink': t.onPrimary,
    // Trip-page colours (the approved reference): the section bar's active tab and price in the main text, its other
    // tabs in the muted text, the underline in the primary.
    '--dest-nav-ink': own ? own.ink : t.textPrimary ?? t.primary,
    '--dest-nav-marker': t.primary,
  };
  if (own) { style['--dest-nav-muted'] = own.muted; style['--dest-nav-line'] = own.line; }
  if (heading) style['--trip-heading-font'] = t.headingFont ? 'var(--dest-heading-font)' : 'var(--dest-font)';
  if (t.pageBg) style['--surface-warm'] = t.pageBg;
  if (t.ink) { style['--ink-900-rgb'] = rgbTriplet(t.ink); style['--ink-900'] = t.ink; style.color = t.ink; }
  if (t.muted) { style['--ink-600'] = t.muted; style['--ink-500'] = t.muted; }
  if (t.line) style['--line'] = t.line;
  const attrs: Record<string, string> = { 'data-trip-theme': config.slug };
  if (t.headingFont) attrs['data-dest-heading'] = t.headingFont;
  return { className: heading?.variable ?? '', style, attrs };
}
