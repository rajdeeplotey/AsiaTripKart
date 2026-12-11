import { NextResponse, type NextRequest } from 'next/server';
import { countryPageHref } from './lib/destination-links';

// Explore and Wishlist (the task bar's pages) are built ahead for their plain address, so they open at once. An
// address with choices (Explore's filters, a shared wishlist) is made on the visit by a twin route
// (app/tour-packages/choices, app/wishlist/shared), exactly as before; the address the visitor sees does not change.
// An exact search for a country with its own page moves there (307), before any page is made. The twins are never
// opened directly. Nothing else passes through here (config.matcher).

const TWINS: Record<string, string> = { '/tour-packages': '/tour-packages/choices', '/wishlist': '/wishlist/shared' };
const TWIN_OF: Record<string, string> = Object.fromEntries(Object.entries(TWINS).map(([page, twin]) => [twin, page]));

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const twin = TWINS[path];
  if (twin && [...request.nextUrl.searchParams.keys()].some((k) => k !== '_rsc')) {
    const sp = request.nextUrl.searchParams;
    const country = path === '/tour-packages' ? countryPageHref(sp.get('q'), sp.get('theme')) : undefined;
    if (country) return NextResponse.redirect(new URL(country, request.url), 307);
    const url = request.nextUrl.clone();
    url.pathname = twin;
    return NextResponse.rewrite(url);
  }
  const page = TWIN_OF[path];
  if (page) {
    const url = request.nextUrl.clone();
    url.pathname = page;
    return NextResponse.redirect(url, 308);
  }
  return NextResponse.next();
}

export const config = { matcher: ['/tour-packages', '/tour-packages/choices', '/wishlist', '/wishlist/shared'] };
