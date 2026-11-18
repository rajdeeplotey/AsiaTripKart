import type { CSSProperties } from 'react';
import type { DestinationConfig } from '@/data/destinations/types';

/**
 * A destination's accent as CSS custom properties on the page root. The CSS modules read them with the site's own
 * colours as fallbacks, so a destination without an accent (Thailand) renders exactly as before.
 *   --dest-accent       italic words, kickers, hairlines, active map dot, small icons (on cream)
 *   --dest-accent-dark  the same on dark photos
 *   --dest-motif        the motif's SVG as a data URI (drawn faintly behind section headings)
 */
export function accentStyle(config: DestinationConfig): CSSProperties | undefined {
  const a = config.accent;
  if (!a) return undefined;
  const style: Record<string, string> = { '--dest-accent': a.color, '--dest-accent-dark': a.onDark };
  if (a.heroShade) style['--dest-hero-shade'] = String(a.heroShade);
  if (a.motif) {
    style['--dest-motif'] = `url("data:image/svg+xml,${encodeURIComponent(a.motif.svg)}")`;
    style['--dest-motif-size'] = `${a.motif.size}px`;
  }
  return style as CSSProperties;
}
