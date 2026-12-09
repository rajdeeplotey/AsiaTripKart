'use client';

import { useSyncExternalStore } from 'react';
import { SIGNED_IN_HINT, type AccountBrief, type MeAnswer } from '@/lib/account-types';
import { initialsOf } from './names';

/**
 * Who is signed in on this browser, for the header's account button and menu on desktop (Part 6).
 * - "unknown" until the page has loaded: the header holds the place of its button and shows neither "Log in" nor
 *   the initials, so a signed-in customer never sees "Log in" first.
 * - Without the SIGNED_IN_HINT cookie: signed out at once, no request.
 * - With it: one request to GET /api/account/me (the server reads its own session: P2), once per tab.
 * - `preview`: the team's /account/preview, not a real login. It lasts until "Log out" or a reload.
 * - `landing`: the welcome loader's initials are on their way to the button; it shows when they land.
 * Kept only in memory (P4).
 */
export type Session =
  | { status: 'unknown' }
  | { status: 'out' }
  | { status: 'in'; account: AccountBrief; preview: boolean; landing: boolean };

const UNKNOWN: Session = { status: 'unknown' };
let session: Session = UNKNOWN;
let started = false;
const subs = new Set<() => void>();
const set = (next: Session) => {
  session = next;
  subs.forEach((f) => f());
};

function start() {
  if (started || typeof window === 'undefined') return;
  started = true;
  if (session.status !== 'unknown') return; // a login or the preview already said who is here
  const hint = document.cookie.split(/;\s*/).includes(`${SIGNED_IN_HINT}=1`);
  if (!hint) {
    session = { status: 'out' };
    return;
  }
  fetch('/api/account/me', { cache: 'no-store', credentials: 'same-origin' })
    .then((r) => r.json() as Promise<MeAnswer>)
    .then((a) => {
      if (session.status !== 'unknown') return; // a login or preview got there first
      set(a.signedIn ? { status: 'in', account: a.account, preview: false, landing: false } : { status: 'out' });
    })
    .catch(() => session.status === 'unknown' && set({ status: 'out' }));
}

export function useSession(): Session {
  return useSyncExternalStore(
    (f) => {
      start();
      subs.add(f);
      return () => subs.delete(f);
    },
    () => (start(), session),
    () => UNKNOWN,
  );
}

/** A real login has just succeeded: the header's button waits, hidden, for the loader's initials to land on it. */
export function beginLanding(who: { firstName: string | null; initials: string | null }) {
  set({ status: 'in', preview: false, landing: true, account: { fullName: who.firstName, initials: who.initials, email: '', counts: { upcomingTrips: null, savedTrips: null } } });
  // The rest (email, counts) from the server's session.
  fetch('/api/account/me', { cache: 'no-store', credentials: 'same-origin' })
    .then((r) => r.json() as Promise<MeAnswer>)
    .then((a) => {
      if (a.signedIn && session.status === 'in' && !session.preview) set({ ...session, account: a.account });
    })
    .catch(() => {});
}

/** The loader's initials have landed on the button (or there was no flight). */
export function endLanding() {
  if (session.status === 'in' && session.landing) set({ ...session, landing: false });
}

/** The team's preview: an account with nothing in it (no name, no email). Kept if one is already showing. */
export function startPreview(opts: { landing?: boolean } = {}) {
  if (session.status === 'in' && !session.preview) return; // a real customer stays themselves
  if (session.status === 'in' && session.preview) {
    if (opts.landing) set({ ...session, landing: true });
    return;
  }
  set({ status: 'in', preview: true, landing: !!opts.landing, account: { fullName: null, initials: null, email: '', counts: { upcomingTrips: 0, savedTrips: null } } });
}

/** The name was changed in "Personal details" (saved on the server, or typed in the preview). */
export function renameSession(fullName: string) {
  if (session.status !== 'in') return;
  set({ ...session, account: { ...session.account, fullName, initials: initialsOf(fullName) || null } });
}

/** Logged out, or the server shows the login page. */
export function signOutSession() {
  if (session.status !== 'out') set({ status: 'out' });
}
