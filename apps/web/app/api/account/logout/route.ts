import { NextResponse } from 'next/server';
import { SIGNED_IN_HINT } from '@/lib/account-types';

/**
 * Log out of this device. There are no sessions yet, so there is nothing to end; the "signed in" hint is cleared.
 * TODO(login): end the session on the server and clear its cookie.
 */
export async function POST() {
  const res = NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } });
  res.cookies.set(SIGNED_IN_HINT, '', { path: '/', maxAge: 0 });
  return res;
}
