import type { Metadata } from 'next';
import { LoginScreen } from '@/components/account/login/LoginScreen';

export const metadata: Metadata = { title: 'Login preview', robots: { index: false, follow: false } };

/**
 * For the owner's team only: the login page's four steps and the welcome loader, working without a login system.
 * Nothing is sent: "Send code" always goes on, the code 000000 is "wrong", any other code opens the loader.
 * The loader says "Welcome" with a person (no real name exists here). Not linked from anywhere.
 */
export default function LoginPreviewPage() {
  return <LoginScreen returnTo="/account" preview />;
}
