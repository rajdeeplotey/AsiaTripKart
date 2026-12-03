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
  vietnam: { href: '/destinations/vietnam', styles: ['family', 'adventure'] },
  dubai: { href: '/destinations/dubai', styles: ['family', 'luxury'] },
  bali: { href: '/destinations/bali', styles: ['honeymoon', 'wellness'] },
  maldives: { href: '/destinations/maldives', styles: ['honeymoon', 'luxury'] },
  uzbekistan: { href: '/destinations/uzbekistan', styles: ['adventure', 'luxury'] },
  'sri lanka': { href: '/destinations/sri-lanka', styles: ['family', 'wildlife'] },
  japan: { href: '/destinations/japan', styles: ['luxury', 'festival'] },
  nepal: { href: '/destinations/nepal', styles: ['pilgrimage', 'adventure', 'budget'] },
  bhutan: { href: '/destinations/bhutan', styles: ['pilgrimage', 'adventure', 'wellness'] },
  singapore: { href: '/destinations/singapore', styles: [] },
  malaysia: { href: '/destinations/malaysia', styles: [] },
  'south korea': { href: '/destinations/south-korea', styles: [] },
  kashmir: { href: '/destinations/kashmir', styles: ['honeymoon', 'family'] },
  cambodia: { href: '/destinations/cambodia', styles: [] },
  georgia: { href: '/destinations/georgia', styles: [] },
  jordan: { href: '/destinations/jordan', styles: [] },
  turkey: { href: '/destinations/turkey', styles: [] },
  kerala: { href: '/destinations/kerala', styles: ['family', 'wellness', 'honeymoon'] },
  kazakhstan: { href: '/destinations/kazakhstan', styles: [] },
};

/** Other names the site uses for a destination with its own page (catalogue countries, menu searches). */
const ALIASES: Record<string, string> = { 'dubai uae': 'dubai', 'dubai, uae': 'dubai', 'bali indonesia': 'bali', 'bali': 'bali', ' indonesia': 'bali', 'korea': 'south korea', 'kashmir india': 'kashmir', 'türkiye': 'turkey', 'turkiye': 'turkey', 'kerala india': 'kerala' };

/** The country's own page for an exact country search (with its matching style filter), or undefined. */
export function countryPageHref(q?: string | null, theme?: string | null): string | undefined {
  const key = q?.trim().toLowerCase();
  const country = key ? COUNTRY_PAGES[ALIASES[key] ?? key] : undefined;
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
