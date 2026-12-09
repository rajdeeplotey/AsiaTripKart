import type { Metadata } from 'next';
import { AccountScreens } from '@/components/account/AccountScreens';
import { PREVIEW_ACCOUNT } from './preview-account';

export const metadata: Metadata = { title: 'Account preview', robots: { index: false, follow: false } };

/** For the owner's team only: the signed-in account without a login system. Not linked from anywhere. */
export default function AccountPreviewPage() {
  return <AccountScreens account={PREVIEW_ACCOUNT} section="overview" preview />;
}
