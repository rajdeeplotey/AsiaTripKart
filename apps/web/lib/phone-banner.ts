// The El Nido photo the phone pages put behind their glass caption when they have no trip photo of their own
// (Trips signed out or with nothing booked, an empty Wishlist, the Wishlist's quote card). The home page's hero photo,
// cropped where the home page crops it on phones.
import { heroSlides } from './content';
import { photo } from './images';

export type PhoneBanner = { src: string; position: string };

const EL_NIDO = heroSlides.find((h) => h.photo === 'hero_el_nido');

export const ELNIDO_BANNER: PhoneBanner = { src: photo('hero_el_nido').src, position: EL_NIDO?.focusPhone ?? '50% 60%' };
