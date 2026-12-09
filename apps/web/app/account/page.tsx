import type { Metadata } from 'next';
import { AccountScreens } from '@/components/account/AccountScreens';
import { LoginScreen } from '@/components/account/login/LoginScreen';
import { getAccount } from '@/lib/account';
import { safeReturnPath } from '@/lib/account-login';

export const metadata: Metadata = { title: 'My account', robots: { index: false, follow: false } };

// Made per customer on every request, never built ahead or cached publicly (P1).
export const dynamic = 'force-dynamic';

/**
 * /account: the signed-in customer's account (phones: Part 5; desktop: the account window's Overview, Part 6), or the
 * login page (Part 4) when there is no session. There is no login system yet, so getAccount() is always null and
 * everyone sees the login.
 * `?next=` is the page to go back to after logging in (a path on this site only; never personal data).
 */
export default async function AccountPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const account = await getAccount();
  if (account) return <AccountScreens account={account} section="overview" />;
  const { next } = await searchParams;
  return <LoginScreen returnTo={safeReturnPath(Array.isArray(next) ? next[0] : next)} />;
}
