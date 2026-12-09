import { NextResponse } from 'next/server';
import { z } from 'zod';
import { NOT_READY_MESSAGE, type SendCodeAnswer } from '@/lib/account-login';

const Body = z.object({ email: z.string().trim().toLowerCase().email().max(254) });

const answer = (body: SendCodeAnswer, status: number) =>
  NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

/**
 * Login step 1: email a 6-number code (the first login creates the account). Answers follow lib/account-login.ts.
 * There is no login system yet, so a valid email gets "not_ready" (503). The email is never logged.
 * TODO(login): send the code through Supabase Auth email OTP (Resend as its sender) and answer { ok: true, resendIn }
 * with the wait from the real limit; answer rate_limited / send_failed from the real errors.
 */
export async function POST(req: Request) {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return answer({ ok: false, error: 'invalid_email', message: 'Please check the email address.' }, 400);
  }
  if (!Body.safeParse(json).success) return answer({ ok: false, error: 'invalid_email', message: 'Please check the email address.' }, 422);
  return answer({ ok: false, error: 'not_ready', message: NOT_READY_MESSAGE }, 503);
}
