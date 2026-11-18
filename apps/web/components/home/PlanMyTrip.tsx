'use client';

import Image from 'next/image';
import { CircleCheck } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import s from './why-plan.module.css';

const STEPS = ['Destination', 'Dates & budget', 'Contact'] as const;

/* Pexels photo, credits in public/images/plan/CREDITS.md */
const PHOTO = {
  src: '/images/plan/guilin-karst-li-river-aerial.jpg',
  alt: 'Aerial view of the Li River winding between karst peaks near Guilin, China',
};

const svg = (d: ReactNode) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{d}</svg>
);

/* Trip styles with their chip icons (inline SVG). */
const STYLES: [string, ReactNode][] = [
  ['Honeymoon', svg(<path d="M12 20.5s-8-4.6-8-10.7A4.4 4.4 0 0 1 12 7.3a4.4 4.4 0 0 1 8 2.5c0 6.1-8 10.7-8 10.7Z" />)],
  ['Family', svg(<><circle cx="8" cy="7" r="2.6" /><circle cx="16.5" cy="8.5" r="2.1" /><path d="M3.5 19.5v-1.6A4.2 4.2 0 0 1 7.7 13.7h.6a4.2 4.2 0 0 1 4.2 4.2v1.6M13.5 19.5v-1.2a3.4 3.4 0 0 1 3-3.4 3.4 3.4 0 0 1 3.9 3.4v1.2" /></>)],
  ['Friends', svg(<><circle cx="9" cy="8" r="3" /><path d="M3 20v-1a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v1" /><path d="M15.5 5.2a3 3 0 0 1 0 5.6M18 14.2a5 5 0 0 1 3 4.8v1" /></>)],
  ['Solo', svg(<><circle cx="12" cy="6.5" r="3" /><path d="M6 21v-2.5A5.5 5.5 0 0 1 11.5 13h1a5.5 5.5 0 0 1 5.5 5.5V21" /></>)],
  ['Corporate / MICE', svg(<><rect x="3" y="7.5" width="18" height="12.5" rx="2.2" /><path d="M9 7.5V5.8A1.8 1.8 0 0 1 10.8 4h2.4A1.8 1.8 0 0 1 15 5.8v1.7M3 12.5h18" /></>)],
];

const Tick = () => svg(<path d="m5 12.5 4.5 4.5L19 7.5" strokeWidth="2.6" />);

/* 9 · Plan my trip: 3-step lead form. Submits to POST /v1/leads once the API ships (backlog E6-10). */
export function PlanMyTrip() {
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);

  const next = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!e.currentTarget.reportValidity()) return;
    if (step < STEPS.length - 1) setStep(step + 1);
    else setDone(true);
  };

  // green progress: halfway to the next circle on steps 1–2, the whole line on the last step
  const fill = step === STEPS.length - 1 ? 100 : (step + 0.5) * 50;

  return (
    <section id="plan-my-trip" className={`${s.scope} ${s.planSection} scroll-mt-24`} aria-label="Plan my trip">
      <div className="container-av">
        <div className={s.plan}>
          <div className={s.photo}>
            <Image src={PHOTO.src} alt={PHOTO.alt} fill quality={90} sizes="(max-width: 900px) 100vw, 50vw" loading="lazy" />
            <div className={s.shade} />
            <div className={s.photoText}>
              <p className={s.kicker}>Tailor-made</p>
              <p className={s.photoHead}>
                <span>Tell us your dream trip.</span>
                <span>We will draft it in <span className={s.amber}>24 hours.</span></span>
              </p>
            </div>
          </div>

          <div className={s.form}>
            {done ? (
              <div className={`animate-fade ${s.done}`}>
                <CircleCheck aria-hidden className="h-14 w-14 text-success" />
                <h2 className="mt-4 text-h3">Request received</h2>
                <p className="mt-2 max-w-sm">A destination expert will call you within 2 working hours with a first draft of your itinerary.</p>
                <button type="button" className="btn-outline mt-6" onClick={() => { setDone(false); setStep(0); }}>Plan another trip</button>
              </div>
            ) : (
              <>
                <p className={s.eyebrow}>Plan my trip</p>
                <h2 className={s.formTitle}>Free itinerary from a <span className={s.green}>local expert</span></h2>

                <div className={s.stepper}>
                  <div className={s.track} aria-hidden="true">
                    <div className={s.trackFill} style={{ width: `${fill}%` }} />
                  </div>
                  <ol className={s.steps} aria-label="Progress">
                    {STEPS.map((label, i) => (
                      <li
                        key={label}
                        className={`${s.step} ${i === step ? s.current : ''} ${i < step ? s.finished : ''}`}
                        aria-current={i === step ? 'step' : undefined}
                      >
                        <span className={s.dot} aria-hidden="true">{i < step ? <Tick /> : i + 1}</span>
                        <span>{i + 1}. {label}{i < step && <span className={s.srOnly}> (done)</span>}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <form onSubmit={next} className={s.formBody} noValidate={false}>
                  <div className={s.fields}>
                    {step === 0 && (
                      <>
                        <label className={s.searchField}>
                          <span className={s.srOnly}>Where would you like to go?</span>
                          {svg(<><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></>)}
                          <input required name="destination" placeholder="Where would you like to go?" title="e.g. Japan, Bali, or 'not sure yet'" className={s.pill} />
                        </label>
                        <fieldset>
                          <legend className={s.srOnly}>Trip style</legend>
                          <div className={s.chips}>
                            {STYLES.map(([t, icon]) => (
                              <label key={t} className={s.chip}>
                                <input type="radio" name="style" value={t} />
                                <span>{icon}{t}</span>
                              </label>
                            ))}
                          </div>
                        </fieldset>
                      </>
                    )}
                    {step === 1 && (
                      <div className={s.twoCol}>
                        <label className={s.label}>
                          Travel month
                          <input required type="month" name="month" className={s.input} />
                        </label>
                        <label className={s.label}>
                          Nights
                          <input required type="number" min={2} max={30} defaultValue={6} name="nights" className={s.input} />
                        </label>
                        <label className={s.label}>
                          Travellers
                          <input required type="number" min={1} max={200} defaultValue={2} name="pax" className={s.input} />
                        </label>
                        <label className={s.label}>
                          Budget per person
                          <select name="budget" className={s.input} defaultValue="50-100">
                            <option value="0-50">Under ₹50,000</option>
                            <option value="50-100">₹50,000 – ₹1 lakh</option>
                            <option value="100-200">₹1 – 2 lakh</option>
                            <option value="200+">₹2 lakh+</option>
                          </select>
                        </label>
                      </div>
                    )}
                    {step === 2 && (
                      <>
                        <div className={s.twoCol}>
                          <label className={s.label}>
                            Full name
                            <input required name="name" autoComplete="name" className={s.input} />
                          </label>
                          <label className={s.label}>
                            Mobile (WhatsApp)
                            <input required type="tel" name="phone" autoComplete="tel" pattern="[+0-9 ]{10,15}" placeholder="+91" className={s.input} />
                          </label>
                        </div>
                        <label className={s.label}>
                          Email
                          <input required type="email" name="email" autoComplete="email" className={s.input} />
                        </label>
                        <label className={s.consent}>
                          <input required type="checkbox" name="consent" />
                          <span>I agree to be contacted about my trip on phone, email and WhatsApp, and to the privacy policy.</span>
                        </label>
                      </>
                    )}
                  </div>
                  <div className={s.actions}>
                    {step > 0 ? (
                      <button type="button" className={s.back} onClick={() => setStep(step - 1)}>← Back</button>
                    ) : <span />}
                    <button type="submit" className={`btn-cta ${s.submit}`}>
                      {step === STEPS.length - 1 ? 'Get my free itinerary' : 'Continue'}
                      {svg(<path d="M5 12h14M13 6l6 6-6 6" />)}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
