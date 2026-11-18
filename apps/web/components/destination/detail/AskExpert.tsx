'use client';

import { CheckCircle2, MessageCircleQuestion } from 'lucide-react';
import { useId, useState } from 'react';
import { track } from '@/lib/analytics';
import { checkContact, sendLead } from '@/lib/enquiry';
import { durationLabel, TIER_LABEL, tiersOf } from '@/lib/trips';
import { useDest } from '../DestinationContext';
import { ContactFields, EMPTY_CONTACT, type Contact } from '../ui/ContactFields';
import { Dialog } from '../ui/Dialog';
import { useDetail } from './DetailState';
import u from '../ui/ui.module.css';
import s from './detail.module.css';

/** Floating "Ask an expert" pill → "Have questions about this package?" form, pre-filled with the package and its chips. */
export function AskExpert() {
  const { pkg, tier } = useDetail();
  const { config } = useDest();
  const id = useId();
  const chips = [durationLabel(pkg), pkg.tripType, tiersOf(pkg).length ? TIER_LABEL[tier] : undefined].filter((x): x is string => !!x);
  const [open, setOpen] = useState(false);
  const [c, setC] = useState<Contact>(EMPTY_CONTACT);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [ref, setRef] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = checkContact(c, true);
    if (message.trim().length < 5) err.message = 'Tell us what you’d like to know';
    setErrors(err);
    if (Object.keys(err).length) return;
    setBusy(true);
    const res = await sendLead({ kind: 'question', source: 'package-ask-expert', packageSlug: pkg.slug, name: c.name, countryCode: c.countryCode, mobile: c.mobile, email: c.email, consent: c.consent, company: c.company, message: `[${pkg.title} · ${chips.join(' · ')}] ${message}` });
    setBusy(false);
    if (!res.ok) { setErrors(res.errors); return; }
    setRef(res.ref);
    track('callback_submit', { source: 'package-ask-expert', package: pkg.slug });
  };

  return (
    <>
      <button type="button" className={s.ask} onClick={() => setOpen(true)}>
        <MessageCircleQuestion aria-hidden size={19} /> <span>Ask an expert</span>
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Have questions about this package?" variant="sheet" size="md">
        <p className={s.askPkg}><strong>{pkg.title}</strong></p>
        <ul className={s.askChips}>{chips.map((x) => <li key={x} className={`${u.pill} ${u.pillGreen}`}>{x}</li>)}</ul>
        {ref ? (
          <p className={s.pcDone} role="status"><CheckCircle2 aria-hidden size={20} /> {`Thanks! A ${config.name} expert will reply soon. Reference`} <strong>{ref}</strong></p>
        ) : (
          <form onSubmit={submit} noValidate style={{ display: 'grid', gap: 12, marginTop: 14 }}>
            <div className={u.field}>
              <label className={u.label} htmlFor={`${id}-msg`}>Your question</label>
              <textarea id={`${id}-msg`} className={u.input} style={{ minHeight: 96, padding: 12 }} value={message} onChange={(e) => setMessage(e.target.value)} placeholder={config.askExample} aria-invalid={errors.message ? true : undefined} data-autofocus />
              {errors.message && <p className={u.error} role="alert">{errors.message}</p>}
            </div>
            <ContactFields value={c} onChange={setC} errors={errors} compact />
            {errors.form && <p className={u.error} role="alert">{errors.form}</p>}
            <button type="submit" className={`${u.btn} ${u.btnPrimary} ${u.btnBlock}`} disabled={busy}>{busy ? 'Sending…' : 'Send my question'}</button>
          </form>
        )}
      </Dialog>
    </>
  );
}
