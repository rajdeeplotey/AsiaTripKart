'use client';

import { useId } from 'react';
import s from './ui.module.css';

export type Contact = { name: string; countryCode: string; mobile: string; email: string; whatsapp: boolean; consent: boolean; company: string };
export const EMPTY_CONTACT: Contact = { name: '', countryCode: '+91', mobile: '', email: '', whatsapp: true, consent: false, company: '' };

const CODES = ['+91', '+971', '+65', '+44', '+1', '+61', '+977', '+880', '+94'];

/** Name, mobile (+91 by default), email, optional WhatsApp updates, consent and a hidden honeypot. */
export function ContactFields({
  value, onChange, errors, withName = true, withWhatsapp = false, tone = 'light', compact = false,
}: {
  value: Contact;
  onChange: (v: Contact) => void;
  errors: Record<string, string>;
  withName?: boolean;
  withWhatsapp?: boolean;
  tone?: 'light' | 'dark';
  compact?: boolean;
}) {
  const id = useId();
  const set = <K extends keyof Contact>(k: K, v: Contact[K]) => onChange({ ...value, [k]: v });
  const err = (k: string) => (errors[k] ? { 'aria-invalid': true as const, 'aria-describedby': `${id}-${k}-err` } : {});
  const msg = (k: string) => errors[k] && <p id={`${id}-${k}-err`} className={s.error} role="alert">{errors[k]}</p>;
  const dark = tone === 'dark' ? { color: '#fff' } : undefined;
  return (
    <div style={{ display: 'grid', gap: compact ? 10 : 14 }}>
      {withName && (
        <div className={s.field}>
          <label className={s.label} style={dark} htmlFor={`${id}-name`}>Full name</label>
          <input id={`${id}-name`} className={s.input} autoComplete="name" value={value.name} onChange={(e) => set('name', e.target.value)} {...err('name')} />
          {msg('name')}
        </div>
      )}
      <div className={s.field}>
        <label className={s.label} style={dark} htmlFor={`${id}-mobile`}>Mobile number</label>
        <div className={s.phone}>
          <select className={s.select} aria-label="Country code" value={value.countryCode} onChange={(e) => set('countryCode', e.target.value)}>
            {CODES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <input id={`${id}-mobile`} className={s.input} type="tel" inputMode="tel" autoComplete="tel-national" placeholder="98765 43210" value={value.mobile} onChange={(e) => set('mobile', e.target.value)} {...err('mobile')} />
        </div>
        {msg('mobile')}
      </div>
      <div className={s.field}>
        <label className={s.label} style={dark} htmlFor={`${id}-email`}>Email</label>
        <input id={`${id}-email`} className={s.input} type="email" autoComplete="email" value={value.email} onChange={(e) => set('email', e.target.value)} {...err('email')} />
        {msg('email')}
      </div>
      {withWhatsapp && (
        <label className={s.check} style={dark}>
          <input type="checkbox" checked={value.whatsapp} onChange={(e) => set('whatsapp', e.target.checked)} />
          Send me trip updates on WhatsApp
        </label>
      )}
      <div>
        <label className={s.check} style={dark}>
          <input type="checkbox" checked={value.consent} onChange={(e) => set('consent', e.target.checked)} {...err('consent')} />
          I agree to be contacted by AsiaTripKart about my enquiry by phone, email or WhatsApp.
        </label>
        {msg('consent')}
      </div>
      <div className={s.honeypot} aria-hidden>
        <label htmlFor={`${id}-company`}>Company</label>
        <input id={`${id}-company`} tabIndex={-1} autoComplete="off" value={value.company} onChange={(e) => set('company', e.target.value)} />
      </div>
    </div>
  );
}
