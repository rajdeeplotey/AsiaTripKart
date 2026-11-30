'use client';

import { CheckCircle2, ChevronDown } from 'lucide-react';
import { useId, useState } from 'react';
import { QuoteForm } from '@/components/destination/QuoteForm';
import { useDetail } from '@/components/destination/detail/DetailState';
import { ContactFields, EMPTY_CONTACT, type Contact } from '@/components/destination/ui/ContactFields';
import { Dialog } from '@/components/destination/ui/Dialog';
import u from '@/components/destination/ui/ui.module.css';
import { track } from '@/lib/analytics';
import { checkContact, sendLead } from '@/lib/enquiry';
import { useTrip } from './TripState';
import t from './trip.module.css';

/**
 * "Get free quote" on the trip page: the site's quote form (pre-filled with the visitor's choices and estimate), and
 * behind "Prefer a call back?" the price card's callback form, unchanged (same fields, same lead to /api/enquiry).
 */
export function TripQuoteDialog({ open, source, onClose }: { open: boolean; source: string; onClose: () => void }) {
  const { pkg } = useDetail();
  const { choices, quote } = useTrip();
  const id = useId();
  const [callOpen, setCallOpen] = useState(false);
  const [c, setC] = useState<Contact>(EMPTY_CONTACT);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [ref, setRef] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = checkContact(c, false);
    setErrors(err);
    if (Object.keys(err).length) return;
    setBusy(true);
    const res = await sendLead({ kind: 'callback', source: 'package-price-card', packageSlug: pkg.slug, countryCode: c.countryCode, mobile: c.mobile, email: c.email, consent: c.consent, company: c.company });
    setBusy(false);
    if (!res.ok) { setErrors(res.errors); return; }
    setRef(res.ref);
    track('callback_submit', { source: 'package-price-card', package: pkg.slug });
  };
  return (
    <Dialog open={open} onClose={onClose} title="Get your free quote" variant="sheet" size="sm">
      <QuoteForm
        source={source}
        packageSlug={pkg.slug}
        prefill={{ tier: choices.tier, roomType: choices.room, estimate: quote.total, adults: choices.adults, children: choices.children }}
        onDone={onClose}
      />
      <div className={t.callback}>
        <button type="button" className={t.callbackToggle} aria-expanded={callOpen} aria-controls={`${id}-call`} onClick={() => setCallOpen(!callOpen)}>
          Prefer a call back? <ChevronDown aria-hidden size={18} />
        </button>
        {ref ? (
          <p className={t.done} role="status"><CheckCircle2 aria-hidden size={18} /> Thanks! Reference <strong>{ref}</strong></p>
        ) : callOpen ? (
          <form id={`${id}-call`} onSubmit={submit} noValidate className={t.callbackForm}>
            <ContactFields value={c} onChange={setC} errors={errors} withName={false} compact />
            {errors.form && <p className={u.error} role="alert">{errors.form}</p>}
            <button type="submit" className={`${u.btn} ${u.btnOutline} ${u.btnBlock}`} disabled={busy}>{busy ? 'Sending…' : 'Get a callback'}</button>
          </form>
        ) : null}
      </div>
    </Dialog>
  );
}
