import type { Metadata } from 'next';
import { AccountHome } from '@/components/account/home/AccountHome';
import type { AccountSummary } from '@/lib/account-types';

export const metadata: Metadata = { title: 'Account preview', robots: { index: false, follow: false } };

/**
 * For the owner's team only: the signed-in Account page, without a login system. Not linked from anywhere.
 * No customer exists, so nothing is made up: no name or email (the viewer may type details in "Edit"; they stay on
 * the page only), 0 upcoming trips and 0 travellers (true: no bookings exist), saved trips from this phone, no next trip.
 */
const EMPTY: AccountSummary = {
  fullName: null,
  initials: null,
  email: '',
  emailVerified: false,
  mobile: null,
  city: null,
  counts: { upcomingTrips: 0, savedTrips: null, travellers: 0, openEnquiries: null },
  nextTrip: null,
};

export default function AccountPreviewPage() {
  return <AccountHome account={EMPTY} preview />;
}
