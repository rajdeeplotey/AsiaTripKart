// Settings and copy every destination shares with Thailand (the reference). Business settings come straight from
// Thailand's config so they can't drift apart; the shared policy text takes the few words that differ per destination.
import { IMPORTANT_INFO, THAILAND, WHY_BOOK } from '../thailand/config';
import type { DestinationConfig } from './types';

export const BUSINESS: Pick<DestinationConfig, 'enquiryHours' | 'gstRate' | 'bookingEnabled' | 'loyalty' | 'visaForIndians'> = {
  enquiryHours: THAILAND.enquiryHours,
  gstRate: THAILAND.gstRate,
  bookingEnabled: THAILAND.bookingEnabled,
  loyalty: THAILAND.loyalty,
  // Visa rules are never written here: the page says "Ask our visa desk" (see data/thailand/config.ts).
  visaForIndians: null,
};

/** Thailand's four trust cards, with the destination named in "Local experts" (only claims the site already makes). */
export function whyBook(expertise: string): DestinationConfig['whyBook'] {
  return WHY_BOOK.map((w) => (w.icon === 'map' ? { ...w, body: `Trips planned by specialists who know ${expertise} first-hand.` } : w));
}

/** Thailand's "Before you book" policies, with the destination's own peak dates in the cancellation note. */
export function importantInfo(peakDates: string): DestinationConfig['importantInfo'] {
  return IMPORTANT_INFO.map((sec) =>
    sec.title === 'Cancellation policy'
      ? { ...sec, items: sec.items.map((it) => (it.startsWith('Peak dates') ? `Peak dates (${peakDates}) and non-refundable rates may carry higher charges.` : it)) }
      : sec,
  );
}
