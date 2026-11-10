import type { Metadata } from 'next';
import { lookupWishItems } from '@/lib/wishlist-catalog';
import { WishlistView } from '@/components/wishlist/WishlistView';

export const metadata: Metadata = {
  title: { absolute: 'Your Wishlist | AsiaTripKart' },
  description: 'Trips you have saved with AsiaTripKart.',
  robots: { index: false, follow: false },
};

type Search = Record<string, string | string[] | undefined>;

/** /wishlist: the visitor's saved trips (from localStorage). /wishlist?ids=… also shows trips shared by someone else. */
export default async function WishlistPage({ searchParams }: { searchParams: Promise<Search> }) {
  const { ids } = await searchParams;
  const shared = lookupWishItems(String(Array.isArray(ids) ? ids[0] : ids ?? '').split(',').filter(Boolean));
  return <WishlistView shared={shared} />;
}
