import { NextResponse } from 'next/server';
import { z } from 'zod';
import { CODE_LENGTH, NOT_READY_MESSAGE, type VerifyAnswer } from '@/lib/account-login';

const Body = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  code: z.string().regex(new RegExp(`^\d{${CODE_LENGTH}}$`)),
});

const answer = (body: VerifyAnswer, status: number) =>
  NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

/**
 * Login step 2: check the 6-number code. Answers follow lib/account-login.ts.
 * There is no login system yet, so every well-formed request gets "not_ready" (503). Nothing is logged.
 * TODO(login): verify with Supabase Auth, set the session cookie (httpOnly, secure, sameSite=lax), and answer
 * { ok: true, firstName, initials, isNew } from the customer's own record, or { error: 'wrong_code', triesLeft } with
 * the server's real count.
 */
export async function POST(req: Request) {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return answer({ ok: false, error: 'invalid', message: 'Please enter the 6 numbers from the email.' }, 400);
  }
  if (!Body.safeParse(json).success) return answer({ ok: false, error: 'invalid', message: 'Please enter the 6 numbers from the email.' }, 422);
  return answer({ ok: false, error: 'not_ready', message: NOT_READY_MESSAGE }, 503);
}
