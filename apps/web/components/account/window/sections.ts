import type { CSSProperties } from 'react';

/** The soft colour circles behind the account icons (the reference's TN). */
export const TINT = {
  n: ['#E3EAF1', '#052943'],
  o: ['#FDE7D6', '#C2540A'],
  g: ['#DDF0EB', '#0F6B5C'],
  a: ['#FFF0C7', '#8A5A00'],
  b: ['#E1ECF9', '#2F6FB5'],
} as const;
export type Tint = keyof typeof TINT;
export const tint = (k: Tint) => ({ '--t': TINT[k][0], '--c': TINT[k][1] }) as CSSProperties;

/**
 * The account window's sections that exist (Part 6). The design also has My trips, Payments and receipts, Saved
 * travellers, My enquiries, My reviews and Login and security: there is no data or page for them yet, so they are
 * left out of the menu and the window (see the Part 6 report). Adding one = a row here, a page, and a section view.
 */
export type SectionKey = 'overview' | 'wishlist';
export const SECTION_KEYS: SectionKey[] = ['overview', 'wishlist'];

export const sectionHref = (key: SectionKey, preview: boolean) => `${preview ? '/account/preview' : '/account'}${key === 'overview' ? '' : `/${key}`}`;
