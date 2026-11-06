import type { Offer } from '@/data/offers';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "31 Dec" (or "31 Dec 2026"), formatted from the string rather than a Date so server and browser render the same text. */
export function formatOfferDate(date: string, withYear = false) {
  const [y, m, d] = date.split('-').map(Number);
  if (!y || !m || !d) return date;
  return withYear ? `${d} ${MONTHS[m - 1]} ${y}` : `${d} ${MONTHS[m - 1]}`;
}

/** The full terms for an offer: its own conditions plus the ones every offer carries. */
export function termsFor(o: Offer) {
  return [
    ...o.points,
    ...o.fine.split(' · '),
    `Valid for bookings made until ${formatOfferDate(o.validTill, true)}.`,
    o.code ? `Enter code ${o.code} at checkout. One code per booking.` : o.bank ? 'Applied at payment when you pay with an eligible card.' : 'Applied automatically at checkout; no code needed.',
    ...(o.terms ?? []),
    'Cannot be combined with other offers.',
    'Subject to availability. AsiaTripKart may change or withdraw this offer at any time.',
  ];
}
