import type { HeadingFont, TripPageColours } from './types';

/**
 * The one look of every trip page and booking step, for every destination (read by tripTheme in
 * components/destination/theme.ts): the owner's approved trip page ("Phuket & Krabi Island Escape"), rose with warm gold,
 * headings in Sarabun. Country pages keep their own theme (config.theme) and are not affected.
 *
 * Contrast (WCAG 2.1): white on #A83A4B 6.23:1 and on #7F2636 9.40:1; #A83A4B on white 6.23:1, on the page #FFFBF8
 * 6.05:1, on the tint #FDF1EF 5.64:1; #2A1B1E on the gold #FFD08A 11.49:1; muted #6A5B5C 6.25:1 on the page.
 * Cards stay white. Ticks, crosses, stars, the discount pill and WhatsApp keep their fixed colours (trip.module.css).
 *
 * A destination may still set its own trip-page colours (config.tripColours); none does now.
 */
export const TRIP_PAGE_COLOURS: TripPageColours = {
  primary: '#A83A4B', primaryDark: '#7F2636', accent: '#FFD08A', accentInk: '#2A1B1E', tint: '#FDF1EF', tintLine: '#F3D2CE',
  pageBg: '#FFFBF8', ink: '#2A1B1E', muted: '#6A5B5C', line: '#EFE4E1',
};

/** Heading face of every trip page and booking step: Sarabun 500/600/700, the instance in components/destination/theme.ts. */
export const TRIP_PAGE_HEADING_FONT: HeadingFont = 'sarabun';
