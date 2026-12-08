/**
 * `sizes` for a full-width photo that loads straight away (not lazily) in a phone-only view, hidden from 1024px.
 * Written in pixels per screen band on purpose: if `sizes` has any "vw" value, next/image leaves every file under
 * 640px wide out of the choice, so the hidden copy on a desktop still downloads a 640px photo. With pixels only, a
 * desktop picks the 16px file and each phone width gets about the file it got with "100vw".
 * (Lazy photos in a hidden view are not downloaded at all, so they can keep "vw" sizes.)
 */
export const PHONE_BANNER_SIZES =
  '(min-width: 1024px) 16px, (min-width: 769px) 1023px, (min-width: 600px) 768px, (min-width: 431px) 599px, (min-width: 394px) 430px, (min-width: 361px) 393px, 360px';
