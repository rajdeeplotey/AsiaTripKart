import type { CSSProperties, ReactNode } from 'react';
import type { DestinationConfig } from '@/data/destinations/types';
import { tripTheme } from '@/components/destination/theme';
import { ThemeScopeProvider } from '@/components/destination/ThemeScope';

/**
 * A trip page (and its booking pages) in the one trip-page theme of every destination (tripTheme: rose, Sarabun
 * headings; data/destinations/trip-page-theme.ts). Dialogs opened from the page carry the same theme (ThemeScopeProvider).
 */
export function TripTheme({ config, className, children }: { config: DestinationConfig; className?: string; children: ReactNode }) {
  const theme = tripTheme(config);
  return (
    <ThemeScopeProvider value={theme}>
      <div className={[className, theme.className].filter(Boolean).join(' ')} style={theme.style as CSSProperties} {...theme.attrs}>
        {children}
      </div>
    </ThemeScopeProvider>
  );
}
