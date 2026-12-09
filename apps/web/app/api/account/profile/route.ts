import { NextResponse } from 'next/server';
import { z } from 'zod';
import { MOBILE_RE, NAME_RE, PROFILE_LIMITS } from '@/lib/account-types';

const Body = z.object({
  fullName: z.string().trim().min(1).max(PROFILE_LIMITS.name).regex(NAME_RE),
  mobile: z.union([z.literal(''), z.string().trim().max(PROFILE_LIMITS.mobile).regex(MOBILE_RE)]),
  city: z.string().trim().max(PROFILE_LIMITS.city),
});

const answer = (body: object, status: number) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

/**
 * "Personal details": the signed-in customer changes their own name, mobile and city. The email cannot be changed here.
 * The values are checked here, never trusted from the browser; the customer comes from the session, never from an id
 * sent by the browser (P2). Nothing is logged.
 * There is no login system yet, so there is no session: every request gets "not signed in" (401).
 * TODO(login): read the session; update only that customer's row; answer { ok: true, fullName, initials, mobile, city }.
 */
export async function POST(req: Request) {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return answer({ ok: false, error: 'invalid', message: 'Please check the details.' }, 400);
  }
  if (!Body.safeParse(json).success) return answer({ ok: false, error: 'invalid', message: 'Please check the details.' }, 422);
  return answer({ ok: false, error: 'signed_out', message: 'Please log in again to save your details.' }, 401);
}
