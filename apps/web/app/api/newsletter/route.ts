import { NextResponse } from 'next/server';
import { z } from 'zod';

const Body = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  // Honeypot: real visitors never see or fill this field.
  company: z.string().max(0).optional(),
  source: z.string().max(40).optional(),
});

/** Footer newsletter sign-up. */
export async function POST(req: Request) {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'invalid_json' }, { status: 400 });
  }
  const parsed = Body.safeParse(json);
  if (!parsed.success) return NextResponse.json({ ok: false, error: 'invalid_email' }, { status: 422 });

  // TODO: send parsed.data.email to the email provider (double opt-in) once one is chosen.
  return NextResponse.json({ ok: true });
}
