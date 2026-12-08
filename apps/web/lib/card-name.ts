// The name a trip card shows: the title without a leading "<destination>:" (the card's label already names the
// destination). Tiny and pure, so the browser can use it too (the wishlist's saved trips); tests/trip-desk.test.ts.

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function cardName(title: string, destination: string): string {
  const first = destination.split(/[\s,]+/)[0] ?? destination;
  for (const prefix of [destination, first]) {
    const m = title.match(new RegExp(`^${escapeRe(prefix)}\\s*[:–—-]\\s*`, 'i'));
    if (m) return title.slice(m[0].length);
  }
  return title;
}
