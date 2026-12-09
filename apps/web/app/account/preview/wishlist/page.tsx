import type { Metadata } from 'next';
import { AccountScreens } from '@/components/account/AccountScreens';
import { WishlistPhoneSlot } from '@/components/account/WishlistPhoneSlot';
import { PREVIEW_ACCOUNT } from '../preview-account';

export const metadata: Metadata = { title: 'Account preview · Wishlist', robots: { index: false, follow: false } };

/** For the owner's team only: the account window's Wishlist section, without a login. */
export default function AccountPreviewWishlistPage() {
  return <AccountScreens account={PREVIEW_ACCOUNT} section="wishlist" preview phone={<WishlistPhoneSlot />} />;
}
