// The booking flow (app/destinations/[destination]/[slug]/book): its steps and the checks on the details a visitor
// types in. The same zod schemas run in the browser (messages under the fields) and on the server (the booking request).
import { z } from 'zod';

export const BOOKING_STEPS = ['Your choices', 'Travellers', 'Payment', 'Booked'] as const;
export type BookingStep = 1 | 2 | 3 | 4;

const phone = z.string().trim().regex(/^\+?\d[\d\s-]{6,16}$/, 'Enter a valid mobile number');
export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name').max(80),
  countryCode: z.string().regex(/^\+\d{1,4}$/),
  mobile: phone,
  email: z.string().trim().email('Enter a valid email').max(120),
  city: z.string().trim().min(2, 'Enter the city you travel from').max(60),
});
export type BookingContact = z.infer<typeof contactSchema>;
export const EMPTY_BOOKING_CONTACT: BookingContact = { name: '', countryCode: '+91', mobile: '', email: '', city: '' };

export type TravellerKind = 'adult' | 'child';
export type Traveller = { kind: TravellerKind; firstName: string; lastName: string; dob: string; passport: string };
export const emptyTraveller = (kind: TravellerKind): Traveller => ({ kind, firstName: '', lastName: '', dob: '', passport: '' });

/** Age in whole years on a date (both YYYY-MM-DD). */
export function ageOn(dob: string, on: string) {
  const [y1, m1, d1] = dob.split('-').map(Number) as [number, number, number];
  const [y2, m2, d2] = on.split('-').map(Number) as [number, number, number];
  return y2 - y1 - (m2 < m1 || (m2 === m1 && d2 < d1) ? 1 : 0);
}

/** A traveller's details; the age must match the kind (adult 12+, child 2–11) on the travel date. */
export function travellerSchema(travelDate: string) {
  return z.object({
    kind: z.enum(['adult', 'child']),
    firstName: z.string().trim().min(1, 'Enter the first name as on the passport').max(60),
    lastName: z.string().trim().min(1, 'Enter the last name as on the passport').max(60),
    dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Enter the date of birth'),
    passport: z.string().trim().max(20, 'Check the passport number').optional().or(z.literal('')),
  }).superRefine((v, ctx) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v.dob) || !travelDate) return;
    const age = ageOn(v.dob, travelDate);
    if (age < 0 || v.dob > new Date().toISOString().slice(0, 10)) ctx.addIssue({ code: 'custom', path: ['dob'], message: 'Check the date of birth' });
    else if (v.kind === 'adult' && age < 12) ctx.addIssue({ code: 'custom', path: ['dob'], message: 'Adults are 12 or older on the travel date' });
    else if (v.kind === 'child' && (age < 2 || age > 11)) ctx.addIssue({ code: 'custom', path: ['dob'], message: 'Children are 2 to 11 years old on the travel date' });
  });
}

/** zod issues as { "field.path": "message" } (first message per field). */
export function fieldErrors(error: z.ZodError, prefix = ''): Record<string, string> {
  const out: Record<string, string> = {};
  for (const i of error.issues) {
    const k = prefix + i.path.join('.');
    if (!out[k]) out[k] = i.message;
  }
  return out;
}

/** Session storage of the details typed in (passport numbers are never stored in the browser). */
export const bookingStoreKey = (slug: string) => `atk:booking:${slug}`;
