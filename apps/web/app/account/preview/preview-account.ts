import type { AccountSummary } from '@/lib/account-types';

/**
 * The preview's account. No customer exists, so nothing is made up: no name or email (the viewer may type details in
 * "Edit"; they stay in the tab's memory only), 0 upcoming trips and 0 travellers (true: no bookings exist), saved
 * trips from this browser, no next trip.
 */
export const PREVIEW_ACCOUNT: AccountSummary = {
  fullName: null,
  initials: null,
  email: '',
  emailVerified: false,
  mobile: null,
  city: null,
  counts: { upcomingTrips: 0, savedTrips: null, travellers: 0, openEnquiries: null },
  nextTrip: null,
};
