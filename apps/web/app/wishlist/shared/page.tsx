import type { Metadata } from 'next';
import { WishlistPage } from '@/components/wishlist/WishlistPage';

export const metadata: Metadata = {
  title: { absolute: 'Your Wishlist | AsiaTripKart' },
  description: 'Trips you have saved with AsiaTripKart.',
  robots: { index: false, follow: false },
};

type Search = Record<string, string | string[] | undefined>;

// /wishlist?ids=… (a shared list), made on the visit (middleware.ts sends such addresses here; the address the visitor
// sees stays /wishlist?ids=…). Not linked directly.
export default async function SharedWishlist({ searchParams }: { searchParams: Promise<Search> }) {
  const { ids } = await searchParams;
  return <WishlistPage ids={String(Array.isArray(ids) ? ids[0] : ids ?? '')} />;
}
