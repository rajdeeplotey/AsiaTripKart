import { NextResponse } from 'next/server';
import { getAccount } from '@/lib/account';
import { SIGNED_IN_HINT, type MeAnswer } from '@/lib/account-types';

// Per customer, on every request (P1).
export const dynamic = 'force-dynamic';

/**
 * The header's account button: who is signed in on this browser, from the server's own session (P2), never from an
 * id the browser sends. Only the name, email and two counts the menu shows. Nothing is logged.
 * Asked only when the browser carries the SIGNED_IN_HINT cookie; a stale hint is cleared here.
 */
export async function GET() {
  const account = await getAccount();
  const body: MeAnswer = account
    ? { signedIn: true, account: { fullName: account.fullName, initials: account.initials, email: account.email, counts: { upcomingTrips: account.counts.upcomingTrips, savedTrips: account.counts.savedTrips } } }
    : { signedIn: false };
  const res = NextResponse.json(body, { headers: { 'Cache-Control': 'private, no-store' } });
  if (!account) res.cookies.set(SIGNED_IN_HINT, '', { path: '/', maxAge: 0 });
  return res;
}
