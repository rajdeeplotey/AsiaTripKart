import { NextResponse } from 'next/server';

/**
 * Log out of this device. There are no sessions yet, so there is nothing to end.
 * TODO(login): end the session on the server and clear its cookie.
 */
export async function POST() {
  return NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } });
}
