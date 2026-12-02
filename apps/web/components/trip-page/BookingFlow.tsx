'use client';

import Image from '@/components/ui/Image';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';
import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Tier } from '@/data/destinations/types';
import { useDest } from '@/components/destination/DestinationContext';
import { useDetail } from '@/components/destination/detail/DetailState';
import { Stepper } from '@/components/destination/ui/Stepper';
import u from '@/components/destination/ui/ui.module.css';
import { BOOKING_STEPS, bookingStoreKey, contactSchema, EMPTY_BOOKING_CONTACT, emptyTraveller, fieldErrors, travellerSchema, type BookingContact, type BookingStep, type Traveller } from '@/lib/booking';
import { ADULTS, CHILDREN, choicesFromQuery, choicesToQuery, departureDates, endDate, fmtLongDate, quoteTrip, ROOM_LABEL, ROOM_SHORT, roomsFor, roomTypesOf, type TripChoices, type TripQuote } from '@/lib/trip-price';
import { inr, packageHref, TIER_LABEL, TIER_STARS, tiersOf } from '@/lib/trips';
import { FinalSteps } from './FinalSteps';
import { tripCover } from './TripHero';
import { DateField, PriceLines } from './TripBody';
import b from './booking.module.css';
import t from './trip.module.css';

const CODES = ['+91', '+971', '+65', '+44', '+1', '+61', '+977', '+880', '+94'];
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const clampStep = (n: number): BookingStep => (n >= 1 && n <= 4 ? (Math.floor(n) as BookingStep) : 1);

/** What the visitor typed in, kept for this browser session (refresh, Back). Passport numbers are never stored. */
type Stored = { contact: BookingContact; adults: Omit<Traveller, 'passport'>[]; children: Omit<Traveller, 'passport'>[]; notes: string };

export type FlowDetails = { contact: BookingContact; travellers: Traveller[]; notes: string };

/**
 * The booking flow: four steps under the trip (?step=1…4). The choices (date, travellers, room, tier, extras) live in
 * the URL query, so a refresh or the browser's Back keeps them; the details typed in live in sessionStorage (no
 * passport numbers). The price is quoteTrip() (lib/trip-price.ts), the same as on the trip page.
 */
export function BookingFlow() {
  const { pkg } = useDetail();
  const { config } = useDest();
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const choices = useMemo(() => choicesFromQuery(pkg, sp), [pkg, sp]);
  const quote = useMemo(() => quoteTrip(pkg, config.gstRate, choices), [pkg, config.gstRate, choices]);
  const asked = clampStep(Number(sp.get('step') ?? 1));
  // A later step needs the earlier ones: no date → step 1.
  const step: BookingStep = asked > 1 && !choices.date ? 1 : asked;

  const url = useCallback((c: TripChoices, s: BookingStep) => `${pathname}?${choicesToQuery(c)}&step=${s}`, [pathname]);
  const set = (patch: Partial<TripChoices>) => router.replace(url({ ...choices, ...patch }, step), { scroll: false });
  const goStep = (s: BookingStep) => router.push(url(choices, s));

  // ── Details typed in (step 2) ──
  const [contact, setContact] = useState<BookingContact>(EMPTY_BOOKING_CONTACT);
  const [adultList, setAdultList] = useState<Traveller[]>([]);
  const [childList, setChildList] = useState<Traveller[]>([]);
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const loaded = useRef(false);
  const key = bookingStoreKey(pkg.slug);
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(key);
      if (raw) {
        const s = JSON.parse(raw) as Stored;
        setContact({ ...EMPTY_BOOKING_CONTACT, ...s.contact });
        setAdultList((s.adults ?? []).map((x) => ({ ...x, passport: '' })));
        setChildList((s.children ?? []).map((x) => ({ ...x, passport: '' })));
        setNotes(s.notes ?? '');
      }
    } catch { /* storage blocked or damaged: start empty */ }
    loaded.current = true;
  }, [key]);
  useEffect(() => {
    if (!loaded.current) return;
    const strip = (l: Traveller[]) => l.map(({ passport: _p, ...rest }) => rest);
    try { sessionStorage.setItem(key, JSON.stringify({ contact, adults: strip(adultList), children: strip(childList), notes } satisfies Stored)); } catch { /* ignore */ }
  }, [key, contact, adultList, childList, notes]);

  const travellers: Traveller[] = [
    ...Array.from({ length: choices.adults }, (_, i) => adultList[i] ?? emptyTraveller('adult')),
    ...Array.from({ length: choices.children }, (_, i) => childList[i] ?? emptyTraveller('child')),
  ];
  const setTraveller = (index: number, patch: Partial<Traveller>) => {
    if (index < choices.adults) setAdultList((l) => { const n = [...l]; n[index] = { ...(n[index] ?? emptyTraveller('adult')), ...patch }; return n; });
    else { const i = index - choices.adults; setChildList((l) => { const n = [...l]; n[i] = { ...(n[i] ?? emptyTraveller('child')), ...patch }; return n; }); }
  };

  // ── Continue ──
  const next1 = () => {
    if (!choices.date) { setErrors({ date: departureDates(pkg)?.length === 0 ? 'No departures are open yet: ask us for dates.' : 'Choose your travel date' }); return; }
    setErrors({});
    goStep(2);
  };
  const next2 = () => {
    const errs: Record<string, string> = {};
    const c = contactSchema.safeParse(contact);
    if (!c.success) Object.assign(errs, fieldErrors(c.error, 'contact.'));
    const ts = travellerSchema(choices.date);
    travellers.forEach((tr, i) => { const r = ts.safeParse(tr); if (!r.success) Object.assign(errs, fieldErrors(r.error, `t${i}.`)); });
    setErrors(errs);
    if (Object.keys(errs).length) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    goStep(3);
  };
  const onNext = step === 1 ? next1 : step === 2 ? next2 : undefined;
  const nextLabel = step === 1 ? 'Continue to travellers' : step === 2 ? `Continue to ${BOOKING_STEPS[2].toLowerCase()}` : '';
  const details: FlowDetails = { contact, travellers, notes };

  return (
    <div className={`${t.container} ${b.wrap}`}>
      <Link href={packageHref(pkg)} className={b.back}><ChevronLeft aria-hidden size={17} /> Back to trip</Link>
      <h1 className={`${b.title} ${t.hd}`}>{`Book ${pkg.title}`}</h1>
      <StepBar step={step} onGo={goStep} />
      <div className={b.grid}>
        <div className={b.step}>
          {step === 1 && <StepChoices choices={choices} set={set} errors={errors} />}
          {step === 2 && (
            <StepTravellers contact={contact} setContact={setContact} travellers={travellers} setTraveller={setTraveller} notes={notes} setNotes={setNotes} errors={errors} />
          )}
          {step >= 3 && <FinalSteps step={step} choices={choices} quote={quote} details={details} goStep={goStep} />}
          {onNext && (
            <div className={b.actions}>
              {step === 1 ? <Link href={packageHref(pkg)} className={b.btnBack}>Back</Link> : <button type="button" className={b.btnBack} onClick={() => goStep((step - 1) as BookingStep)}>Back</button>}
              <p className={b.actionsTotal}>Total <strong>{inr(quote.total)}</strong></p>
              <button type="button" className={`${t.btn} ${t.btnFill} ${b.continue}`} onClick={onNext}>{nextLabel}</button>
            </div>
          )}
        </div>
        <Summary choices={choices} quote={quote} />
      </div>
      {onNext && (
        <>
          <div className={b.barSpacer} aria-hidden />
          <div className={b.bar}>
            {step > 1 && (
              <button type="button" className={b.barBack} onClick={() => goStep((step - 1) as BookingStep)} aria-label={`Back to ${(BOOKING_STEPS[step - 2] ?? 'previous step').toLowerCase()}`}>
                <ChevronLeft aria-hidden size={20} />
              </button>
            )}
            <p>Total <strong>{inr(quote.total)}</strong></p>
            <button type="button" className={`${t.btn} ${t.btnFill}`} onClick={onNext}>Continue</button>
          </div>
        </>
      )}
    </div>
  );
}

/** The step bar. A finished step is a button back to it (not once the trip is booked); the details typed in are kept. */
function StepBar({ step, onGo }: { step: BookingStep; onGo: (s: BookingStep) => void }) {
  return (
    <ol className={b.steps} aria-label="Booking steps">
      {BOOKING_STEPS.map((label, i) => {
        const n = i + 1;
        const cls = n === step ? b.cur : n < step ? b.done : undefined;
        return (
          <li key={label} className={cls} aria-current={n === step ? 'step' : undefined}>
            {n < step && step < 4 ? (
              <button type="button" className={b.stepBtn} onClick={() => onGo(n as BookingStep)}>
                <span className={b.num} aria-hidden>{n}</span>
                <span className={b.stepLabel}>{label}<span className="sr-only"> (done, go back to this step)</span></span>
              </button>
            ) : (
              <>
                <span className={b.num} aria-hidden>{n}</span>
                <span className={b.stepLabel}>{label}{n < step ? <span className="sr-only"> (done)</span> : null}</span>
              </>
            )}
          </li>
        );
      })}
    </ol>
  );
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();
  return (
    <section className={`${t.box} ${b.block}`} aria-labelledby={id}>
      <h2 id={id} className={`${b.blockTitle} ${t.hd}`}>{title}</h2>
      {children}
    </section>
  );
}

/* ── Step 1: Your choices ─────────────────────────────────────────────── */
function StepChoices({ choices, set, errors }: { choices: TripChoices; set: (p: Partial<TripChoices>) => void; errors: Record<string, string> }) {
  const { pkg } = useDetail();
  const { config, img } = useDest();
  const id = useId();
  const tiers = tiersOf(pkg);
  const rooms = roomTypesOf(pkg, choices.tier);
  const hotels = pkg.hotelsByTier[choices.tier] ?? [];
  const breakfast = pkg.included.some((x) => /breakfast/i.test(x));
  const notIncluded = [!pkg.flightsIncluded && 'flights', !pkg.inclusions.visa && 'visa'].filter(Boolean) as string[];
  return (
    <>
      <Block title="Dates and travellers">
        <div className={b.fieldGrid}>
          <div>
            <DateField id={`${id}-date`} value={choices.date} onChange={(date) => set({ date })} />
            {errors.date && <p className={u.error} role="alert">{errors.date}</p>}
          </div>
          <div className={u.field}>
            <label className={u.label} htmlFor={`${id}-room`}>Room type</label>
            <select id={`${id}-room`} className={u.select} value={choices.room} onChange={(e) => set({ room: e.target.value as TripChoices['room'] })}>
              {rooms.map((r) => <option key={r} value={r}>{ROOM_LABEL[r]}</option>)}
            </select>
          </div>
          <Stepper label="Adults" hint="12+ years" value={choices.adults} min={ADULTS.min} max={ADULTS.max} onChange={(adults) => set({ adults })} />
          <Stepper label="Children" hint="2–11 years" value={choices.children} min={CHILDREN.min} max={CHILDREN.max} onChange={(children) => set({ children })} />
          <div className={u.field}>
            <span className={u.label} id={`${id}-rooms`}>Rooms</span>
            <output className={b.readonly} aria-labelledby={`${id}-rooms`}>{plural(roomsFor(choices.adults, choices.room), `${ROOM_SHORT[choices.room].toLowerCase()} room`)}</output>
          </div>
          {choices.children > 0 && (
            <fieldset className={b.radios}>
              <legend className={u.label}>Children’s bed</legend>
              <label><input type="radio" name={`${id}-bed`} checked={choices.childBed} onChange={() => set({ childBed: true })} /> With bed</label>
              <label><input type="radio" name={`${id}-bed`} checked={!choices.childBed} onChange={() => set({ childBed: false })} /> Without bed</label>
            </fieldset>
          )}
        </div>
      </Block>

      {hotels.length > 0 && (
        <Block title="Hotels">
          {tiers.length > 1 && (
            <div className={t.tiers} role="radiogroup" aria-label="Hotel tier">
              {tiers.map((x) => (
                <button key={x} type="button" role="radio" aria-checked={choices.tier === x} onClick={() => set({ tier: x as Tier })}>
                  {TIER_LABEL[x]} <small>({TIER_STARS[x]}★)</small>
                </button>
              ))}
            </div>
          )}
          {hotels.map((h) => {
            const key = config.places[h.city]?.image;
            const im = key ? img(key) : null;
            return (
              <div key={h.city + h.name} className={b.city}>
                <span className={b.cityThumb}>{im && <Image src={im.src} alt="" fill sizes="72px" />}</span>
                <span>
                  <p className={b.cityLabel}>{h.city}</p>
                  <strong>{h.name}<span className={t.stars} aria-label={`${h.stars} star`}>{'★'.repeat(h.stars)}</span></strong>
                  <small>{plural(h.nights, 'night')}{breakfast ? ' · room with breakfast' : ''}</small>
                </span>
                <span className={b.tag}>Included</span>
              </div>
            );
          })}
        </Block>
      )}

      {pkg.addOns.length > 0 && (
        <Block title="Extras">
          {pkg.addOns.map((a) => {
            const on = choices.addOns.includes(a.title);
            return (
              <label key={a.title} className={b.extra}>
                <input type="checkbox" checked={on} onChange={() => set({ addOns: on ? choices.addOns.filter((x) => x !== a.title) : [...choices.addOns, a.title] })} />
                <strong>{a.title}</strong>
                <span>{a.detail}</span>
                <b>{a.fromPrice ? `+ ${inr(a.fromPrice)} pp` : 'Price on request'}</b>
              </label>
            );
          })}
        </Block>
      )}
      {notIncluded.length > 0 && <p className={b.note}>Not included: {notIncluded.join(' and ')}. We can add them on request.</p>}
    </>
  );
}

/* ── Step 2: Travellers ───────────────────────────────────────────────── */
function Field({ id, label, error, optional, children }: { id: string; label: string; error?: string; optional?: string; children: (a: { id: string; 'aria-invalid'?: true; 'aria-describedby'?: string }) => ReactNode }) {
  return (
    <div className={u.field}>
      <label className={u.label} htmlFor={id}>{label}{optional ? <span className={b.optional}> ({optional})</span> : null}</label>
      {children({ id, ...(error ? { 'aria-invalid': true as const, 'aria-describedby': `${id}-err` } : {}) })}
      {error && <p id={`${id}-err`} className={u.error} role="alert">{error}</p>}
    </div>
  );
}

function StepTravellers({ contact, setContact, travellers, setTraveller, notes, setNotes, errors }: {
  contact: BookingContact; setContact: (c: BookingContact) => void; travellers: Traveller[]; setTraveller: (i: number, p: Partial<Traveller>) => void;
  notes: string; setNotes: (s: string) => void; errors: Record<string, string>;
}) {
  const id = useId();
  const c = (k: keyof BookingContact, v: string) => setContact({ ...contact, [k]: v });
  let adultNo = 0;
  return (
    <>
      <Block title="Contact details">
        <div className={b.fieldGrid}>
          <Field id={`${id}-name`} label="Full name" error={errors['contact.name']}>{(a) => <input {...a} className={u.input} autoComplete="name" value={contact.name} onChange={(e) => c('name', e.target.value)} />}</Field>
          <Field id={`${id}-mobile`} label="Mobile number" error={errors['contact.mobile']}>
            {(a) => (
              <div className={u.phone}>
                <select className={u.select} aria-label="Country code" value={contact.countryCode} onChange={(e) => c('countryCode', e.target.value)}>
                  {CODES.map((x) => <option key={x} value={x}>{x}</option>)}
                </select>
                <input {...a} className={u.input} type="tel" inputMode="tel" autoComplete="tel-national" value={contact.mobile} onChange={(e) => c('mobile', e.target.value)} />
              </div>
            )}
          </Field>
          <Field id={`${id}-email`} label="Email" error={errors['contact.email']}>{(a) => <input {...a} className={u.input} type="email" autoComplete="email" value={contact.email} onChange={(e) => c('email', e.target.value)} />}</Field>
          <Field id={`${id}-city`} label="City travelling from" error={errors['contact.city']}>{(a) => <input {...a} className={u.input} autoComplete="address-level2" value={contact.city} onChange={(e) => c('city', e.target.value)} />}</Field>
        </div>
      </Block>
      <Block title="Who is travelling">
        {travellers.map((tr, i) => {
          if (tr.kind === 'adult') adultNo += 1;
          const label = tr.kind === 'adult' ? 'Adult' : 'Child (2–11)';
          const f = `${id}-t${i}`;
          return (
            <div key={i} className={b.traveller}>
              <h3 className={`${b.travellerTitle} ${t.hd}`}>{`Traveller ${i + 1} · ${label}`}</h3>
              <div className={b.fieldGrid}>
                <Field id={`${f}-first`} label="First name (as on passport)" error={errors[`t${i}.firstName`]}>{(a) => <input {...a} className={u.input} autoComplete={adultNo === 1 && tr.kind === 'adult' ? 'given-name' : 'off'} value={tr.firstName} onChange={(e) => setTraveller(i, { firstName: e.target.value })} />}</Field>
                <Field id={`${f}-last`} label="Last name" error={errors[`t${i}.lastName`]}>{(a) => <input {...a} className={u.input} autoComplete={adultNo === 1 && tr.kind === 'adult' ? 'family-name' : 'off'} value={tr.lastName} onChange={(e) => setTraveller(i, { lastName: e.target.value })} />}</Field>
                <Field id={`${f}-dob`} label="Date of birth" error={errors[`t${i}.dob`]}>{(a) => <input {...a} className={u.input} type="date" max={new Date().toISOString().slice(0, 10)} value={tr.dob} onChange={(e) => setTraveller(i, { dob: e.target.value })} />}</Field>
                <Field id={`${f}-passport`} label="Passport number" optional="can be added later" error={errors[`t${i}.passport`]}>{(a) => <input {...a} className={u.input} autoComplete="off" value={tr.passport} onChange={(e) => setTraveller(i, { passport: e.target.value })} />}</Field>
              </div>
            </div>
          );
        })}
      </Block>
      <Block title="Anything we should know?">
        <Field id={`${id}-notes`} label="Notes" optional="optional">{(a) => <textarea {...a} className={u.input} style={{ minHeight: 96, padding: 12 }} maxLength={1000} value={notes} onChange={(e) => setNotes(e.target.value)} />}</Field>
      </Block>
    </>
  );
}

/* ── Summary ──────────────────────────────────────────────────────────── */
export function Summary({ choices, quote }: { choices: TripChoices; quote: TripQuote }) {
  const { pkg } = useDetail();
  const { config, img } = useDest();
  const hero = tripCover(pkg, img);
  const hotels = pkg.hotelsByTier[choices.tier] ?? [];
  const category = pkg.category.split(' · ')[0];
  const travellers = [plural(choices.adults, 'adult'), choices.children ? plural(choices.children, 'child', 'children') : ''].filter(Boolean).join(', ');
  return (
    <aside className={`${t.box} ${b.summary}`} aria-label="Your booking">
      <div className={b.strip}><Image src={hero.src} alt="" fill sizes="350px" style={hero.style} /></div>
      <div className={b.sumBody}>
        <p className={b.sumLabel}>{[config.name, category].filter(Boolean).join(' · ')}</p>
        <p className={`${b.sumTitle} ${t.hd}`}>{pkg.title}</p>
        <dl className={b.sumList}>
          <div><dt>Dates</dt><dd>{choices.date ? `${fmtLongDate(choices.date)} to ${fmtLongDate(endDate(choices.date, pkg.nights))} (${plural(pkg.nights, 'night')})` : 'Choose your travel date'}</dd></div>
          <div><dt>Travellers</dt><dd>{travellers}</dd></div>
          <div><dt>Rooms</dt><dd>{plural(roomsFor(choices.adults, choices.room), `${ROOM_SHORT[choices.room].toLowerCase()} room`)}</dd></div>
          {hotels.length > 0 && <div><dt>Hotels ({TIER_LABEL[choices.tier]})</dt><dd>{hotels.map((h) => <span key={h.city} style={{ display: 'block' }}>{`${h.name}, ${h.city} · ${plural(h.nights, 'night')}`}</span>)}</dd></div>}
        </dl>
        <div className={t.priceBox}><PriceLines quote={quote} choices={choices} discountPct={pkg.discountPct} /></div>
      </div>
    </aside>
  );
}
