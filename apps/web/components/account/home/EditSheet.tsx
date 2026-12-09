'use client';

import { useEffect, useId, useState, type FormEvent } from 'react';
import { CircleAlert } from 'lucide-react';
import { MOBILE_RE, NAME_RE, PROFILE_LIMITS } from '@/lib/account-types';
import { useSheet } from '@/components/glass/use-sheet';
import glass from '@/components/glass/glass.module.css';
import s from './account.module.css';

export type Profile = { fullName: string; mobile: string; city: string };

/**
 * "Personal details": a frosted sheet from the bottom (the shared useSheet: a native dialog, focus stays inside,
 * Escape and a tap on the dimmed page close it). Full name, mobile and city can be changed; the email is shown as
 * "Used to log in" and cannot be changed here. The server checks the values again (app/api/account/profile).
 * Preview: nothing is sent; the details stay on this page until it is closed (never stored).
 */
export function EditSheet({ open, onClose, email, profile, preview, onSaved }: { open: boolean; onClose: () => void; email: string; profile: Profile; preview: boolean; onSaved: (p: Profile) => void }) {
  const id = useId();
  const sheet = useSheet();
  const [form, setForm] = useState(profile);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(profile);
      setError(null);
      sheet.open();
    } else sheet.close();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // However it closes (Escape, the dimmed page, Close), the page hears about it.
  useEffect(() => {
    const d = sheet.ref.current;
    if (!d) return;
    d.addEventListener('close', onClose);
    return () => d.removeEventListener('close', onClose);
  }, [sheet.ref, onClose]);

  const check = (p: Profile): string | null => {
    if (!p.fullName.trim() || !NAME_RE.test(p.fullName.trim())) return 'Please enter your full name in letters.';
    if (p.mobile.trim() && !MOBILE_RE.test(p.mobile.trim())) return 'Please check the mobile number.';
    return null;
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const next = { fullName: form.fullName.trim(), mobile: form.mobile.trim(), city: form.city.trim() };
    const problem = check(next);
    if (problem) return setError(problem);
    setBusy(true);
    setError(null);
    if (!preview) {
      const res = await fetch('/api/account/profile', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(next) })
        .then((r) => r.json() as Promise<{ ok: boolean; message?: string }>)
        .catch(() => ({ ok: false, message: 'We could not reach AsiaTripKart. Please try again.' }));
      if (!res.ok) {
        setBusy(false);
        return setError(res.message ?? 'Please try again.');
      }
    }
    setBusy(false);
    onSaved(next);
    sheet.close();
  };

  return (
    <dialog ref={sheet.ref} className={`${s.sheet} ${glass.sheet}`} aria-labelledby={`${id}-t`} onClick={sheet.onClick}>
      <span className={s.grab} aria-hidden />
      <div className={s.sh}>
        <h2 id={`${id}-t`}>Personal details</h2>
        <button type="button" className={s.link} onClick={() => sheet.close()}>
          Close
        </button>
      </div>
      <form onSubmit={save} noValidate>
        <label className={s.fd}>
          <span>Full name</span>
          <input name="name" autoComplete="name" maxLength={PROFILE_LIMITS.name} value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
        </label>
        <div className={s.fd2}>
          <label className={s.fd}>
            <span>Mobile</span>
            <input name="tel" type="tel" inputMode="tel" autoComplete="tel" maxLength={PROFILE_LIMITS.mobile} value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} />
          </label>
          <label className={s.fd}>
            <span>City</span>
            <input name="city" autoComplete="address-level2" maxLength={PROFILE_LIMITS.city} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          </label>
        </div>
        <div className={`${s.fd} ${s.locked}`}>
          <span>Email</span>
          <div>
            <b>{email || 'Your login email'}</b>
            <small>Used to log in</small>
          </div>
        </div>
        {error && (
          <p role="alert" className={s.err}>
            <CircleAlert aria-hidden />
            {error}
          </p>
        )}
        <button type="submit" className={s.save} aria-busy={busy || undefined}>
          Save changes
        </button>
      </form>
    </dialog>
  );
}
