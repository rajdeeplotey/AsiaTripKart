import type { Metadata } from 'next';
import { AccountScreens } from '@/components/account/AccountScreens';
import { WishlistPhoneSlot } from '@/components/account/WishlistPhoneSlot';
import { LoginScreen } from '@/components/account/login/LoginScreen';
import { getAccount } from '@/lib/account';

export const metadata: Metadata = { title: 'Wishlist · My account', robots: { index: false, follow: false } };

// Per customer, on every request (P1).
export const dynamic = 'force-dynamic';

/** /account/wishlist: the account window's Wishlist section (desktop); the phone Wishlist below 1024px. Login first. */
export default async function AccountWishlistPage() {
  const account = await getAccount();
  if (!account) return <LoginScreen returnTo="/account/wishlist" />;
  return <AccountScreens account={account} section="wishlist" phone={<WishlistPhoneSlot />} />;
}
