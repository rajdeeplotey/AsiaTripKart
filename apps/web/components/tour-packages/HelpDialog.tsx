'use client';

import { useEffect, useRef, useState } from 'react';
import { ContactFields, EMPTY_CONTACT, type Contact } from '@/components/destination/ui/ContactFields';
import { QuoteForm } from '@/components/destination/QuoteForm';
import { checkContact, sendLead } from '@/lib/enquiry';
import s from './tour-packages.module.css';

// The page's two forms in a plain dialog (the native <dialog>: focus stays inside, Esc closes, the page behind is
// inert). No animation, unlike the shared Dialog, which this page must not use. "callback": the site's call-back form
// (name, mobile, email, consent → a 'callback' enquiry). "quote": the site's existing quote form (QuoteForm).

export function HelpDialog({ kind, onClose }: { kind: '' | 'callback' | 'quote'; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (kind && !d.open) d.showModal();
    if (!kind && d.open) d.close();
  }, [kind]);

  return (
    <dialog ref={ref} className={s.dialog} aria-labelledby="tp-dialog-title" onClose={onClose} onCancel={onClose}>
      {kind && (
        <div className={s.dialogBody}>
          <div className={s.dialogHead}>
            <h2 id="tp-dialog-title" className={s.dialogTitle}>{kind === 'callback' ? 'Get a free callback' : 'Tell us what you want'}</h2>
            <button type="button" className={s.close} onClick={onClose} aria-label="Close">×</button>
          </div>
          {kind === 'callback' ? <Callback /> : <QuoteForm source="tour-packages-empty" onDone={onClose} />}
        </div>
      )}
    </dialog>
  );
}

function Callback() {
  const [c, setC] = useState<Contact>(EMPTY_CONTACT);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [ref, setRef] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = checkContact(c, true);
    setErrors(err);
    if (Object.keys(err).length) return;
    setBusy(true);
    const res = await sendLead({ kind: 'callback', source: 'tour-packages', name: c.name, countryCode: c.countryCode, mobile: c.mobile, email: c.email, consent: c.consent, company: c.company });
    setBusy(false);
    if (!res.ok) return setErrors(res.errors);
    setRef(res.ref);
  };
  if (ref) return <p className={s.helpText} role="status">Thanks! A specialist will call you soon. Reference <strong>{ref}</strong>.</p>;
  return (
    <form onSubmit={submit} noValidate className={s.dialogForm}>
      <p className={s.helpText}>Tell us your dates and budget on the call; a specialist suggests two or three trips that fit.</p>
      <ContactFields value={c} onChange={setC} errors={errors} compact />
      {errors.form && <p className={s.error} role="alert">{errors.form}</p>}
      <button type="submit" className={s.inkBtn} disabled={busy}>{busy ? 'Sending…' : 'Get a callback'}</button>
    </form>
  );
}
