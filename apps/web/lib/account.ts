/**
 * The signed-in customer's Account page data (app/account/(overview)/page.tsx, components/account/home).
 *
 * Everything here is made on the server for the one customer whose session it is (P1, P2): never cached publicly,
 * never built ahead. Money arrives as finished text and a paid share from the server's own calculation (P3): the
 * browser only shows it. A value the site has no data for is null, and the page leaves that element out.
 *
 * There is no login system yet (docs/backend-audit.md), so there is never a session and getAccount() returns null:
 * /account shows the login page (Part 4).
 */
export type { AccountSummary, NextTrip } from './account-types';
import type { AccountSummary } from './account-types';

/**
 * TODO(login): read the session cookie, load the customer's own record (customers, bookings, wishlist_items,
 * saved_travellers, enquiries; apps/api/prisma/schema.prisma) and return it; null when there is no valid session.
 */
export async function getAccount(): Promise<AccountSummary | null> {
  return null;
}
