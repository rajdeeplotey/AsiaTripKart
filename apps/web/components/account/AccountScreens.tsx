'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import type { AccountSummary } from '@/lib/account-types';
import { useWishlist } from '@/lib/wishlist';
import { markSignedIn, resetAccountMark } from './account-signal';
import { initialsOf } from './names';
import { renameSession, signOutSession, startPreview } from './session';
import { AccountHome } from './home/AccountHome';
import { EditSheet, type Profile } from './home/EditSheet';
import { AccountWindow } from './window/AccountWindow';
import type { SectionKey } from './window/sections';
import s from './home/account.module.css';

/**
 * The signed-in account, one per page: the phone design below 1024px (AccountHome, Part 5; or `phone`, a section's
 * own phone page), the desktop window from 1024px (AccountWindow, Part 6). Both share the details, the "Personal
 * details" sheet and "Log out".
 *
 * `preview` (/account/preview only): there is no login yet, so there is no customer. Nothing is made up: no name or
 * email (the viewer may type details in "Edit"; they stay in this tab's memory only), the counts the preview page
 * gives, saved trips from this browser. The header shows the preview's account button until "Log out" or a reload.
 */
export function AccountScreens({ account, section, preview = false, phone }: { account: AccountSummary; section: SectionKey; preview?: boolean; phone?: ReactNode }) {
  const router = useRouter();
  const device = useWishlist();
  const [profile, setProfile] = useState<Profile>({ fullName: account.fullName ?? '', mobile: account.mobile ?? '', city: account.city ?? '' });
  const [sheetOpen, setSheetOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);

  // Signed in: the task bar's Account icon is filled here; in the preview, the header shows the preview's button.
  useEffect(() => {
    markSignedIn();
    if (preview) startPreview();
  }, [preview]);

  const name = profile.fullName.trim();
  const initials = (name ? initialsOf(name) : account.initials) || '';
  const saved = account.counts.savedTrips ?? device.count;

  const onSaved = (p: Profile) => {
    setProfile(p);
    renameSession(p.fullName);
  };

  const logOut = async () => {
    if (leaving) return;
    setLeaving(true);
    if (!preview) await fetch('/api/account/logout', { method: 'POST' }).catch(() => {});
    signOutSession();
    resetAccountMark();
    router.replace('/account');
    router.refresh();
  };

  const shared = { account, preview, name, initials, saved, onEdit: () => setSheetOpen(true), onLogOut: logOut, leaving };
  return (
    <>
      {phone ?? <AccountHome {...shared} />}
      <div className={s.desk}>
        <AccountWindow {...shared} section={section} />
      </div>
      <EditSheet open={sheetOpen} onClose={() => setSheetOpen(false)} email={account.email} profile={profile} preview={preview} onSaved={onSaved} />
    </>
  );
}
