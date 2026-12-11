import type { Metadata } from 'next';
import { WishlistPage } from '@/components/wishlist/WishlistPage';

export const metadata: Metadata = {
  title: { absolute: 'Your Wishlist | AsiaTripKart' },
  description: 'Trips you have saved with AsiaTripKart.',
  robots: { index: false, follow: false },
};

// Built ahead and served at once (the task bar's Wishlist): it holds no one's saved trips (the browser fills them in).
// A shared list (?ids=…) is made on the visit instead, by ./shared (middleware.ts), exactly as before.

export default function Wishlist() {
  return <WishlistPage ids="" />;
}
