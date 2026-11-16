/**
 * Where a destination link should go. Countries with their own redesigned page are linked to it directly; every other
 * destination opens the shared listing (/tour-packages?q=…).
 *
 * Link straight to the country page rather than through /tour-packages?q=Thailand: that URL only redirects, and during
 * a client-side navigation the redirect hop renders an empty <main> (the footer jumps into view) until the second
 * request arrives.
 */
const COUNTRY_PAGES: Record<string, { href: string; styles: readonly string[] }> = {
  thailand: { href: '/destinations/thailand', styles: ['honeymoon', 'family', 'budget', 'luxury', 'festival'] },
};

/** The country's own page for an exact country search (with its matching style filter), or undefined. */
export function countryPageHref(q?: string | null, theme?: string | null): string | undefined {
  const country = q ? COUNTRY_PAGES[q.trim().toLowerCase()] : undefined;
  if (!country) return undefined;
  return theme && country.styles.includes(theme) ? `${country.href}?style=${theme}` : country.href;
}

/** The listing for a destination name (and optional theme): its country page if it has one, else /tour-packages. */
export function listingHref(q?: string | null, theme?: string | null): string {
  const page = countryPageHref(q, theme);
  if (page) return page;
  const parts = [q && `q=${encodeURIComponent(q)}`, theme && `theme=${encodeURIComponent(theme)}`].filter(Boolean);
  return parts.length ? `/tour-packages?${parts.join('&')}` : '/tour-packages';
}
