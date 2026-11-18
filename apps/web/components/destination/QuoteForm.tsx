'use client';

import { ArrowLeft, ArrowRight, Check, CheckCircle2 } from 'lucide-react';
import { useId, useMemo, useState } from 'react';
import { STYLE_LABELS as THAILAND_STYLES, THAILAND } from '@/data/thailand/config';
import { STYLE_LABELS } from '@/data/destinations/styles';
import type { TripStyle } from '@/data/destinations/types';
import { useDestOptional } from './DestinationContext';
import { track } from '@/lib/analytics';
import { checkContact, sendLead } from '@/lib/enquiry';
import { ContactFields, EMPTY_CONTACT, type Contact } from './ui/ContactFields';
import { Stepper } from './ui/Stepper';
import u from './ui/ui.module.css';
import s from './quote.module.css';

export type TripPrefill = { style?: TripStyle; hotel?: string; tier?: string; roomType?: string; estimate?: number; adults?: number; children?: number; /** Shown in the form and sent with the lead, e.g. the saved trips it is about. */ note?: string };

/** The page's destination; outside one (the wishlist page) the form keeps Thailand's wording, as before. */
function useQuoteDest() {
  const d = useDestOptional();
  const name = d?.config.name ?? THAILAND.name;
  const h = d?.config.enquiryHours ?? THAILAND.enquiryHours;
  const styles = d?.config.styles ?? (Object.keys(THAILAND_STYLES) as TripStyle[]);
  return { name, hoursLine: `${h.from}–${h.to} ${h.tz}`, styles };
}

/** "✓ No payment · ✓ Reply within 1 hour (09:00–21:00 IST) · ✓ 100% free" — hours from config. */
export function Reassurance() {
  const { hoursLine } = useQuoteDest();
  return (
    <ul className={s.reassure} aria-label="About your quote">
      <li><Check aria-hidden size={14} /> No payment</li>
      <li><Check aria-hidden size={14} /> Reply within 1 hour ({hoursLine})</li>
      <li><Check aria-hidden size={14} /> 100% free</li>
    </ul>
  );
}

function nextMonths(n = 12) {
  const out: string[] = [];
  const d = new Date();
  d.setDate(1);
  for (let i = 0; i < n; i++) {
    out.push(d.toLocaleString('en-IN', { month: 'long', year: 'numeric' }));
    d.setMonth(d.getMonth() + 1);
  }
  return out;
}

/**
 * 2-step quote form: 1 Your trip → 2 Your details → confirmation with a reference number.
 * `source` identifies where it was sent from; `packageSlug` and `prefill` carry the package and calculator choices.
 */
export function QuoteForm({ source, packageSlug, prefill, onDone }: { source: string; packageSlug?: string; prefill?: TripPrefill; onDone?: () => void }) {
  const dest = useQuoteDest();
  const id = useId();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [trip, setTrip] = useState({
    adults: prefill?.adults ?? 2, children: prefill?.children ?? 0, infants: 0,
    style: prefill?.style ?? '', when: 'month' as 'month' | 'dates', month: '', arrival: '', departure: '', hotel: prefill?.hotel ?? '',
  });
  const [contact, setContact] = useState<Contact>(EMPTY_CONTACT);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [ref, setRef] = useState('');
  const months = useMemo(() => nextMonths(), []);
  const today = new Date().toISOString().slice(0, 10);

  const toStep2 = () => {
    const e: Record<string, string> = {};
    if (trip.when === 'dates' && trip.arrival && trip.departure && trip.departure <= trip.arrival) e.departure = 'Departure must be after arrival';
    setErrors(e);
    if (Object.keys(e).length) return;
    setStep(2);
    track('quote_step', { step: 2, source });
  };

  const submit = async () => {
    const e = checkContact(contact, true);
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    const res = await sendLead({
      kind: 'quote', source, packageSlug,
      name: contact.name, countryCode: contact.countryCode, mobile: contact.mobile, email: contact.email,
      whatsapp: contact.whatsapp, consent: contact.consent, company: contact.company, message: prefill?.note,
      trip: {
        adults: trip.adults, children: trip.children, infants: trip.infants, style: trip.style || undefined,
        month: trip.when === 'month' ? trip.month || undefined : undefined,
        arrival: trip.when === 'dates' ? trip.arrival || undefined : undefined,
        departure: trip.when === 'dates' ? trip.departure || undefined : undefined,
        hotel: trip.hotel || undefined, tier: prefill?.tier, roomType: prefill?.roomType, estimate: prefill?.estimate,
      },
    });
    setBusy(false);
    if (!res.ok) {
      setErrors(res.errors);
      track('quote_submit_failed', { source });
      return;
    }
    setRef(res.ref);
    setStep(3);
    track('quote_submit', { source, package: packageSlug ?? 'listing' });
  };

  if (step === 3) {
    return (
      <div className={s.success} role="status">
        <CheckCircle2 aria-hidden size={40} className={s.successIcon} />
        <p className={s.successTitle}>Thank you, {contact.name.split(' ')[0]}!</p>
        <p>{`Your ${dest.name} quote request is with our specialists. We’ll reply within 1 hour (${dest.hoursLine}).`}</p>
        <p className={s.ref}>Reference <strong>{ref}</strong></p>
        {onDone && <button type="button" className={`${u.btn} ${u.btnOutline} ${u.btnSm}`} onClick={onDone}>Close</button>}
      </div>
    );
  }

  return (
    <form className={s.form} noValidate onSubmit={(e) => { e.preventDefault(); if (step === 1) toStep2(); else void submit(); }}>
      <ol className={s.progress} aria-label="Quote steps">
        <li className={step >= 1 ? s.on : ''} aria-current={step === 1 ? 'step' : undefined}><span>1</span> Your trip</li>
        <li className={step >= 2 ? s.on : ''} aria-current={step === 2 ? 'step' : undefined}><span>2</span> Your details</li>
      </ol>

      {prefill?.note && <p className={s.note}>{prefill.note}</p>}
      {step === 1 ? (
        <div className={s.fields}>
          <Stepper label="Adults" hint="12+ years" value={trip.adults} min={1} max={30} onChange={(n) => setTrip({ ...trip, adults: n })} />
          <Stepper label="Children" hint="2–11 years" value={trip.children} max={20} onChange={(n) => setTrip({ ...trip, children: n })} />
          <Stepper label="Infants" hint="Under 2" value={trip.infants} max={10} onChange={(n) => setTrip({ ...trip, infants: n })} />
          <div className={u.field}>
            <label className={u.label} htmlFor={`${id}-style`}>Trip style</label>
            <select id={`${id}-style`} className={u.select} value={trip.style} onChange={(e) => setTrip({ ...trip, style: e.target.value })}>
              <option value="">Any style</option>
              {dest.styles.map((k) => <option key={k} value={k}>{STYLE_LABELS[k]}</option>)}
            </select>
          </div>
          <fieldset className={s.when}>
            <legend className={u.label}>When do you want to travel?</legend>
            <div className={s.segment} role="radiogroup" aria-label="Travel time">
              <label><input type="radio" name={`${id}-when`} checked={trip.when === 'month'} onChange={() => setTrip({ ...trip, when: 'month' })} /> Month</label>
              <label><input type="radio" name={`${id}-when`} checked={trip.when === 'dates'} onChange={() => setTrip({ ...trip, when: 'dates' })} /> Exact dates</label>
            </div>
            {trip.when === 'month' ? (
              <select aria-label="Travel month" className={u.select} value={trip.month} onChange={(e) => setTrip({ ...trip, month: e.target.value })}>
                <option value="">I’m flexible</option>
                {months.map((m) => <option key={m}>{m}</option>)}
              </select>
            ) : (
              <div className={s.dates}>
                <div className={u.field}>
                  <label className={u.label} htmlFor={`${id}-arr`}>Arrival</label>
                  <input id={`${id}-arr`} className={u.input} type="date" min={today} value={trip.arrival} onChange={(e) => setTrip({ ...trip, arrival: e.target.value })} />
                </div>
                <div className={u.field}>
                  <label className={u.label} htmlFor={`${id}-dep`}>Departure</label>
                  <input id={`${id}-dep`} className={u.input} type="date" min={trip.arrival || today} value={trip.departure} onChange={(e) => setTrip({ ...trip, departure: e.target.value })} aria-invalid={errors.departure ? true : undefined} />
                </div>
                {errors.departure && <p className={u.error} role="alert">{errors.departure}</p>}
              </div>
            )}
          </fieldset>
          <div className={u.field}>
            <label className={u.label} htmlFor={`${id}-hotel`}>Hotel category</label>
            <select id={`${id}-hotel`} className={u.select} value={trip.hotel} onChange={(e) => setTrip({ ...trip, hotel: e.target.value })}>
              <option value="">No preference</option>
              <option value="3">3★ Standard</option>
              <option value="4">4★ Premium</option>
              <option value="5">5★ Luxury</option>
            </select>
          </div>
          <button type="submit" className={`${u.btn} ${u.btnPrimary} ${u.btnBlock} ${u.btnArrow}`}>
            Continue <ArrowRight aria-hidden size={17} />
          </button>
        </div>
      ) : (
        <div className={s.fields}>
          <ContactFields value={contact} onChange={setContact} errors={errors} withWhatsapp compact />
          {errors.form && <p className={u.error} role="alert">{errors.form}</p>}
          <button type="submit" className={`${u.btn} ${u.btnPrimary} ${u.btnBlock}`} disabled={busy} data-autofocus>
            {busy ? 'Sending…' : 'Get my free quote'}
          </button>
          <button type="button" className={s.back} onClick={() => setStep(1)}>
            <ArrowLeft aria-hidden size={15} /> Back to your trip
          </button>
        </div>
      )}
      <Reassurance />
    </form>
  );
}
