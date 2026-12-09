'use client';

import { useSyncExternalStore } from 'react';

/**
 * When the task bar's Account icon is filled (components/header/MobileTabBar.tsx, the one rule Part 4 adds to it).
 * - Before a login completes, the icon stays an outline, even on the login page, which belongs to Account.
 * - The welcome loader's initials land on it: it fills (with a small pop) at that moment.
 * - After that the task bar's normal rule: filled while the customer is on Account. When the login started on
 *   another page, it shows filled for 0.6s as the circle lands, then the task bar shows that page as usual.
 * Kept only in memory: nothing is stored in the browser (P4).
 * TODO(login): when sessions exist, start `signedIn` from the server's answer, and clear it on "Log out".
 */
type Mark = { signedIn: boolean; flash: boolean; bump: number };

const SERVER: Mark = { signedIn: false, flash: false, bump: 0 };
let mark: Mark = SERVER;
let flashTimer: number | undefined;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

export const FLASH_MS = 600;

/** The welcome loader's initials have landed on Account. */
export function markAccountLanded() {
  window.clearTimeout(flashTimer);
  mark = { signedIn: true, flash: true, bump: mark.bump + 1 };
  emit();
  flashTimer = window.setTimeout(() => {
    mark = { ...mark, flash: false };
    emit();
  }, FLASH_MS);
}

/** Back to logged out (the login preview's "Start again"; later, "Log out"). */
export function resetAccountMark() {
  window.clearTimeout(flashTimer);
  mark = { signedIn: false, flash: false, bump: mark.bump };
  emit();
}

export function useAccountMark(): Mark {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => mark,
    () => SERVER,
  );
}

/** The Account page itself, opened while signed in (no loader): the icon is filled at once, without a pop. */
export function markSignedIn() {
  if (mark.signedIn) return;
  mark = { ...mark, signedIn: true };
  emit();
}
