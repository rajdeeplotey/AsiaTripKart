/**
 * The home hero's slide timing, shared with the Account page's soft-colour background (components/account/home), so
 * both change slides at the same pace with the same push movement.
 */

/** Every slide's display time. */
export const ROTATE_MS = 6000;
/** Below 1024px a slide change is one quick move: the new photo comes in from the right, the old one moves 16% left. */
export const SMALL_MOVE_MS = 350;
export const SMALL_MOVE_EASE = 'cubic-bezier(.3, .1, .2, 1)';
export const SMALL_OUT_SHIFT = 16; // % of the width the outgoing slide moves the other way

/** The slide the visitor last saw on the home hero, for this tab only (a number, nothing personal: P4). */
const KEY = 'atk:hero-slide';
export function saveHeroSlide(i: number) {
  try {
    sessionStorage.setItem(KEY, String(i));
  } catch {
    /* storage off: nothing to remember */
  }
}
export function readHeroSlide(count: number): number {
  try {
    const n = Number(sessionStorage.getItem(KEY));
    return Number.isInteger(n) && n >= 0 && n < count ? n : 0;
  } catch {
    return 0;
  }
}

/** From 1024px a slide change is the desktop hero's slower slide-over (the Account window's background uses it too). */
export const MOVE_MS = 1000;
export const MOVE_EASE = 'cubic-bezier(.65, .02, .2, 1)';
