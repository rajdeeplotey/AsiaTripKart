import type { Metadata } from 'next';
import { TripsScreen } from '@/components/trips/TripsScreen';
import { topPicks } from '@/components/tour-packages/filters';
import { listingTrips } from '@/components/tour-packages/listing-trips';
import { getAccount } from '@/lib/account';
import { DESTINATION_SLUGS, getDestination, type DestinationData } from '@/lib/destinations';

export const metadata: Metadata = { title: 'My trips', robots: { index: false, follow: false } };

// Made per customer on every request, never built ahead or cached publicly (P1).
export const dynamic = 'force-dynamic';

/**
 * /trips: the task bar's "Trips" (components/trips/TripsScreen.tsx). Signed out: "Log in to see your trips". Signed in
 * with nothing booked: "No trips yet". Signed in with bookings: a short card to them in the account. There is no login
 * system yet, so getAccount() is always null and everyone sees the signed-out view.
 */
export default async function TripsPage() {
  const account = await getAccount();
  if (!account) return <TripsScreen state="out" />;
  const upcoming = account.counts.upcomingTrips ?? 0;
  if (upcoming > 0) return <TripsScreen state="booked" count={upcoming} href={account.nextTrip?.href ?? '/account'} />;
  // The showcase reads the sample data files (no database).
  const ideas = topPicks(listingTrips(DESTINATION_SLUGS.map((s) => getDestination(s)).filter((d): d is DestinationData => !!d)));
  return <TripsScreen state="empty" ideas={ideas} />;
}
