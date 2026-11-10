import { NextResponse } from 'next/server';
import { z } from 'zod';

// Leads from the Thailand pages: the 2-step quote form, callback forms and "Ask an expert".
// TODO(CRM): forward `lead` to the CRM / sales inbox (e.g. a webhook) instead of only logging it.

const phone = z.string().trim().regex(/^\+?\d[\d\s-]{6,16}$/, 'Enter a valid mobile number');
const base = z.object({
  kind: z.enum(['quote', 'callback', 'question']),
  source: z.string().max(80),
  packageSlug: z.string().max(80).optional(),
  name: z.string().trim().min(2, 'Enter your name').max(80).optional(),
  countryCode: z.string().regex(/^\+\d{1,4}$/).default('+91'),
  mobile: phone,
  email: z.string().trim().email('Enter a valid email').max(120),
  whatsapp: z.boolean().optional(),
  consent: z.literal(true, { errorMap: () => ({ message: 'Please agree to be contacted' }) }),
  message: z.string().max(1000).optional(),
  /** Honeypot: real visitors never see or fill it. */
  company: z.string().max(0).optional(),
  trip: z
    .object({
      adults: z.number().int().min(1).max(30),
      children: z.number().int().min(0).max(20),
      infants: z.number().int().min(0).max(10),
      style: z.string().max(40).optional(),
      month: z.string().max(20).optional(),
      arrival: z.string().max(10).optional(),
      departure: z.string().max(10).optional(),
      hotel: z.string().max(20).optional(),
      tier: z.string().max(20).optional(),
      roomType: z.string().max(20).optional(),
      estimate: z.number().nonnegative().optional(),
    })
    .optional(),
});

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request' }, { status: 400 });
  }
  const parsed = base.safeParse(body);
  if (!parsed.success) {
    const errors = Object.fromEntries(parsed.error.issues.map((i) => [i.path.join('.'), i.message]));
    return NextResponse.json({ ok: false, errors }, { status: 422 });
  }
  const lead = parsed.data;
  // A filled honeypot is a bot: answer like a success so it learns nothing, but drop the lead.
  if (lead.company) return NextResponse.json({ ok: true, ref: 'ATK-000000' });
  if (lead.kind === 'quote' && !lead.name) return NextResponse.json({ ok: false, errors: { name: 'Enter your name' } }, { status: 422 });

  const ref = `ATK-${Date.now().toString(36).toUpperCase().slice(-6)}`;
  console.info('[enquiry]', ref, JSON.stringify({ ...lead, receivedAt: new Date().toISOString() }));
  return NextResponse.json({ ok: true, ref });
}
