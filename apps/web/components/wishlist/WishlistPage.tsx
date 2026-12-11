import { topPicks } from '@/components/tour-packages/filters';
import { listingTrips } from '@/components/tour-packages/listing-trips';
import { WishlistPhone } from '@/components/wishlist/WishlistPhone';
import { WishlistView } from '@/components/wishlist/WishlistView';
import w from '@/components/wishlist/wishlist-phone.module.css';
import { DESTINATION_SLUGS, getDestination, type DestinationData } from '@/lib/destinations';
import { ELNIDO_BANNER } from '@/lib/phone-banner';
import { lookupWishItems } from '@/lib/wishlist-catalog';

/**
 * The Wishlist page: the visitor's saved trips. They live in this browser (and, signed in, in the customer's account),
 * so the server sends no saved trips: the page fills them in on the device (lib/wishlist.ts). `ids` (from
 * /wishlist?ids=…) also shows trips shared by someone else (catalogue trips only). Under 1024px: the phone design
 * (WishlistPhone); from 1024px the existing page (WishlistView), unchanged. "Popular right now" (empty wishlist,
 * phones) is Explore's top picks.
 * Two routes show it: /wishlist, built ahead (it is the same for everyone, so it opens at once), and /wishlist/shared,
 * made on the visit for a shared list (middleware.ts sends /wishlist?ids=… there; the address does not change).
 */
export async function WishlistPage({ ids }: { ids: string }) {
  const shared = lookupWishItems(ids.split(',').filter(Boolean));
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
