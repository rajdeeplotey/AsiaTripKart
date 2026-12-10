import type { CSSProperties } from 'react';

/**
 * Discover glass captions (listing.module.css .glassCaption): the panel's strength for the few photos where white text
 * on the standard panel (rgba(14,30,50,.34)) falls under 4.5:1. Measured on 10 Dec 2026 as drawn, at 1536x730 and at
 * 390 wide: the average background under the text (photo blurred and tinted, text hidden) against white, raised in .02
 * steps until 4.5:1, never past .46 (owner's limit). A photo used at both sizes keeps the larger of the two.
 * Photos at .46 that still stay a little under 4.5:1 are marked "short": the owner's limit stops them there.
 * Keyed by the photo's file, so a new photo starts at the standard strength: check it and add it here if needed.
 */
const STRENGTH: Record<string, number> = {
  '/images/destinations/cambodia/mosaic-3.webp': 0.44, // Royal Palace, Phnom Penh
  '/images/destinations/jordan/mosaic-2.webp': 0.46, // Oval Plaza, Jerash (short: 4.2:1 desktop, 4.05:1 phone)
  '/images/destinations/jordan/mosaic-3.webp': 0.44, // Amman Citadel
  '/optimized/images/destinations/kazakhstan/hero.webp': 0.46, // Charyn Canyon
  '/images/destinations/kazakhstan/place-astana.webp': 0.4, // Astana
  '/images/destinations/kerala/mosaic-2.webp': 0.42, // Periyar Lake, Thekkady
  '/images/destinations/maldives/mosaic-1.webp': 0.46, // South Malé Atoll (short: 3.8:1 desktop, 4.0:1 phone)
  '/images/destinations/nepal/mosaic-1.webp': 0.46, // Swayambhunath, Kathmandu (short: 4.2:1 desktop)
  '/images/destinations/sri-lanka/mosaic-2.webp': 0.44, // Temple of the Tooth, Kandy
  '/images/destinations/sri-lanka/place-bentota.webp': 0.36, // Bentota
  '/images/thailand/koh-samui-beach.webp': 0.44, // Koh Samui
  '/images/thailand/maya-bay-beach.webp': 0.38, // Maya Bay
  '/images/thailand/maya-bay-boats.webp': 0.36, // Phi Phi
  '/images/thailand/railay-beach.webp': 0.46, // Krabi, Railay Beach on phones (short: 4.3:1 and 4.2:1)
  '/images/destinations/uzbekistan/mosaic-1.webp': 0.44, // Registan, Samarkand
  '/images/destinations/uzbekistan/mosaic-2.webp': 0.46, // Kalyan Mosque, Bukhara (short: 4.3:1 desktop and phone)
};

/** The caption's style for one photo: its own strength when it needs one, else nothing (the standard .34). */
export function captionStyle(src: string): CSSProperties | undefined {
  const a = STRENGTH[src];
  return a ? ({ '--cap-a': String(a) } as CSSProperties) : undefined;
}
