import { topPicks } from '@/components/tour-packages/filters';
import { listingTrips } from '@/components/tour-packages/listing-trips';
import { WishlistPhone } from '@/components/wishlist/WishlistPhone';
import { DESTINATION_SLUGS, getDestination, type DestinationData } from '@/lib/destinations';
import { ELNIDO_BANNER } from '@/lib/phone-banner';

/** Below 1024px the account's Wishlist section is the phone Wishlist page itself (Part 3), as on /wishlist. */
export function WishlistPhoneSlot() {
  const ideas = topPicks(listingTrips(DESTINATION_SLUGS.map((s) => getDestination(s)).filter((d): d is DestinationData => !!d)));
  return <WishlistPhone shared={[]} ideas={ideas} banner={ELNIDO_BANNER} />;
}
