// Thailand-bound shortcuts kept for callers outside the destination pages (footer links, wishlist catalogue).
// The destination pages themselves use lib/trips.ts with the destination's own package list.
import IMAGES from '@/data/thailand/images.json';
import { PACKAGES } from '@/data/thailand/packages';
import type { ImageKey, Package } from '@/data/destinations/types';
import { wishFromPackage } from './trips';

export { DURATIONS } from './trips';
export { PACKAGES };

const images = IMAGES as Record<ImageKey, (typeof IMAGES)[keyof typeof IMAGES]>;
export const getPackage = (slug: string) => PACKAGES.find((p) => p.slug === slug);

/** Wishlist snapshot of a Thailand package (lib/wishlist.ts). */
export const wishFromThailand = (p: Package) => wishFromPackage(p, images[p.images[0]!]!, 'Thailand');
