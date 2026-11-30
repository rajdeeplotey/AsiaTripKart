import type { CSSProperties, ReactNode } from 'react';
import type { DestinationConfig } from '@/data/destinations/types';
import { tripTheme } from '@/components/destination/theme';
import { ThemeScopeProvider } from '@/components/destination/ThemeScope';

/**
 * A trip page (and its booking pages) in its destination's theme: the theme comes from the trip's destination config
 * (the page loads the trip from its destination's data), never from the URL text. A destination without a theme keeps
 * the site's default theme. Dialogs opened from the page carry the same theme (ThemeScopeProvider).
 */
export function TripTheme({ config, className, children }: { config: DestinationConfig; className?: string; children: ReactNode }) {
  const theme = tripTheme(config);
  const root = (
    <div className={[className, theme?.className].filter(Boolean).join(' ')} style={theme?.style as CSSProperties | undefined} {...theme?.attrs}>
      {children}
    </div>
  );
  return theme ? <ThemeScopeProvider value={theme}>{root}</ThemeScopeProvider> : root;
}
