/**
 * The customer login's contract: email, then a 6-number code, no password; the first login creates the account.
 * Shared by the two server endpoints (app/api/account/code, app/api/account/verify) and the login screen.
 *
 * There is no login system yet (docs/backend-audit.md: no database, no sessions, no emails). Until one is built, both
 * endpoints answer "not_ready", and the login screen says so. When the real login is built (Supabase Auth email codes
 * sent through Resend, per the audit), only the two route files change: they keep these answer shapes, and the screen,
 * the loader and the task bar work unchanged.
 *
 * Rules the real login must keep (docs/account-pages-design brief, P1 to P7):
 * - Every answer comes from the server. The number of tries left, the wait before "Send again", the name and the
 *   initials are the server's; the browser never invents them.
 * - No email, name or code in URLs, logs, analytics or localStorage.
 * - Limits on attempts and sends are the server's (and Supabase Auth's); the screen only shows what it is told.
 */

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
export const CODE_LENGTH = 6;

export type SendCodeAnswer =
  /** The code was sent. `resendIn`: seconds until "Send again" may be used, from the server's own limit. */
  | { ok: true; resendIn: number }
  | { ok: false; error: 'not_ready' | 'rate_limited' | 'send_failed' | 'invalid_email'; message: string };

export type VerifyAnswer =
  /** Logged in. `firstName` and `initials` are null when the account has no name yet. */
  | { ok: true; firstName: string | null; initials: string | null; isNew: boolean }
  /** `triesLeft` is the server's count; null when the server gives none. */
  | { ok: false; error: 'wrong_code'; triesLeft: number | null; message: string }
  | { ok: false; error: 'not_ready' | 'expired' | 'rate_limited' | 'invalid'; message: string };

export const NOT_READY_MESSAGE = 'Login is not switched on yet. Please ask us on WhatsApp.';

/**
 * Where to go after logging in: only a path on this site (no other site, no "//host", no backslashes), else the
 * account. The path never carries personal data: it is the page the customer was on.
 */
export function safeReturnPath(raw: unknown, fallback = '/account'): string {
  if (typeof raw !== 'string' || raw.length > 300) return fallback;
  if (!raw.startsWith('/') || raw.startsWith('//') || raw.includes('\\') || /[\u0000-\u001f]/.test(raw)) return fallback;
  if (raw.startsWith('/account/login-preview') || raw.startsWith('/account/preview')) return fallback;
  return raw;
}
