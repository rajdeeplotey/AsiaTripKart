import type { Metadata } from 'next';
import { topPicks } from '@/components/tour-packages/filters';
import { listingTrips } from '@/components/tour-packages/listing-trips';
import { WishlistPhone } from '@/components/wishlist/WishlistPhone';
import { WishlistView } from '@/components/wishlist/WishlistView';
import w from '@/components/wishlist/wishlist-phone.module.css';
import { DESTINATION_SLUGS, getDestination, type DestinationData } from '@/lib/destinations';
import { ELNIDO_BANNER } from '@/lib/phone-banner';
import { lookupWishItems } from '@/lib/wishlist-catalog';

export const metadata: Metadata = {
  title: { absolute: 'Your Wishlist | AsiaTripKart' },
  description: 'Trips you have saved with AsiaTripKart.',
  robots: { index: false, follow: false },
};

type Search = Record<string, string | string[] | undefined>;

/**
 * /wishlist: the visitor's saved trips. They live in this browser (and, signed in, in the customer's account), so the
 * server sends no saved trips: the page fills them in on the device (lib/wishlist.ts). /wishlist?ids=… also shows trips
 * shared by someone else (catalogue trips only). Under 1024px: the phone design (WishlistPhone); from 1024px the
 * existing page (WishlistView), unchanged. "Popular right now" (empty wishlist, phones) is Explore's top picks.
 */
export default async function WishlistPage({ searchParams }: { searchParams: Promise<Search> }) {
  const { ids } = await searchParams;
  const shared = lookupWishItems(String(Array.isArray(ids) ? ids[0] : ids ?? '').split(',').filter(Boolean));
  // The showcase reads the sample data files (no database).
  const ideas = topPicks(listingTrips(DESTINATION_SLUGS.map((s) => getDestination(s)).filter((d): d is DestinationData => !!d)));
  return (
    <>
      <WishlistPhone shared={shared} ideas={ideas} banner={ELNIDO_BANNER} />
      <div className={w.desk}>
        <WishlistView shared={shared} />
      </div>
    </>
  );
}
