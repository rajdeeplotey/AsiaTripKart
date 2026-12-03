/**
 * Hero layout per destination page: 'wide' (the default cover under the white header) or 'full' (a full-screen cover
 * that starts at the top of the page, under a see-through header, like the homepage hero). Kept in this small file
 * because the header (a client component in the root layout) reads it too, without loading the destination data.
 */
export type HeroLayout = 'wide' | 'full';

// No destination uses 'full' at the moment (the Japan trial went back to 'wide'); the option stays available.
const LAYOUTS: Readonly<Record<string, HeroLayout>> = {};

export const heroLayoutOf = (slug: string): HeroLayout => LAYOUTS[slug] ?? 'wide';

/** True on a destination page (/destinations/<slug>) whose hero is a full-screen cover. */
export function isFullHeroPath(path: string | null): boolean {
  const m = path?.match(/^\/destinations\/([^/]+)\/?$/);
  return !!m && heroLayoutOf(m[1]!) === 'full';
}
