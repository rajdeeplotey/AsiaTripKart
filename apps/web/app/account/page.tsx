import type { Metadata } from 'next';
import { LoginScreen } from '@/components/account/login/LoginScreen';
import { safeReturnPath } from '@/lib/account-login';

export const metadata: Metadata = { title: 'My account', robots: { index: false, follow: false } };

// Made per customer on every request, never built ahead or cached publicly (P1): when sessions exist, a logged-in
// customer gets the account here and a logged-out one the login.
export const dynamic = 'force-dynamic';

/**
 * /account. There is no login system yet (no sessions), so everyone sees the login page.
 * `?next=` is the page to go back to after logging in (a path on this site only; never personal data).
 * TODO(login): read the session on the server here; logged in, show the account (Part 3's design).
 */
export default async function AccountPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const { next } = await searchParams;
  return <LoginScreen returnTo={safeReturnPath(Array.isArray(next) ? next[0] : next)} />;
}
