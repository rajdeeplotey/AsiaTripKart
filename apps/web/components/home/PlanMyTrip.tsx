'use client';

import Image from '@/components/ui/Image';
import { CircleCheck } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import s from './why-plan.module.css';

const STEPS = ['Destination', 'Dates & Budget', 'Contact'] as const;

/* The owner's finished picture (1881 × 836): Ha Long Bay with the card's text already lettered on its left half
   (x 3.9–51.3%, y 31.7–83.7%). Shown untouched; the same words are on the page as visually hidden text, so the image
   has an empty alt. The CSS keeps that text clear of the form panel at every width. */
const PICTURE_SRC = '/optimized/free.jpg';

const svg = (d: ReactNode) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{d}</svg>
);

/* Solid 24×24 icon (currentColor fill). */
const solid = (d: ReactNode) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">{d}</svg>
);

/* Trip styles with their solid chip icons. */
const STYLES: [string, ReactNode][] = [
  ['Honeymoon', solid(<path d="M12 21s-8.6-4.9-8.6-11.4A4.7 4.7 0 0 1 12 6.8a4.7 4.7 0 0 1 8.6 2.8C20.6 16.1 12 21 12 21Z" />)],
  ['Family', solid(<><circle cx="7.5" cy="6.5" r="2.8" /><circle cx="16.8" cy="8" r="2.3" /><circle cx="12.2" cy="13.2" r="1.8" /><path d="M2.5 19.6a5 5 0 0 1 9.4-2.4 3.4 3.4 0 0 0-2.3 3.2v.1H3.4a.9.9 0 0 1-.9-.9ZM12.2 16a3.4 3.4 0 0 1 3.4 3.4v.6a.5.5 0 0 1-.5.5h-5.8a.5.5 0 0 1-.5-.5v-.6a3.4 3.4 0 0 1 3.4-3.4ZM13.5 16.4a4.5 4.5 0 0 1 8 2.9v.4a.9.9 0 0 1-.9.9h-4.1v-.1a4.4 4.4 0 0 0-3-4.1Z" /></>)],
  ['Friends', solid(<><circle cx="9" cy="7.5" r="3.3" /><path d="M2.4 19.6a6.6 6.6 0 0 1 13.2 0 .9.9 0 0 1-.9.9H3.3a.9.9 0 0 1-.9-.9Z" /><circle cx="16.6" cy="8.3" r="2.7" /><path d="M17.4 20.5h3.5a.9.9 0 0 0 .9-.9 5.3 5.3 0 0 0-6.9-5 8.3 8.3 0 0 1 2.5 5.9Z" /></>)],
  ['Solo', solid(<><circle cx="12" cy="6.8" r="3.6" /><path d="M4.8 20a7.2 7.2 0 0 1 14.4 0 .9.9 0 0 1-.9.9H5.7a.9.9 0 0 1-.9-.9Z" /></>)],
  ['Corporate / MICE', solid(<path fillRule="evenodd" d="M9.6 3.4h4.8a2 2 0 0 1 2 2v1.4h3.2a2.2 2.2 0 0 1 2.2 2.2v3.4H2.2V9A2.2 2.2 0 0 1 4.4 6.8h3.2V5.4a2 2 0 0 1 2-2Zm.2 2v1.4h4.4V5.4H9.8ZM2.2 13.8h8.2v1a1 1 0 0 0 1 1h1.2a1 1 0 0 0 1-1v-1h8.2v4.6a2.2 2.2 0 0 1-2.2 2.2H4.4a2.2 2.2 0 0 1-2.2-2.2v-4.6Z" />)],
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

  // navy line from the first circle up to the current one
  const fill = (step / (STEPS.length - 1)) * 100;

  return (
    <section id="plan-my-trip" className={`${s.scope} ${s.planSection} scroll-mt-24`} aria-label="Plan my trip">
      <div className="container-av">
        <div className={s.plan}>
          {/* The picture area: left of the form panel, running under its curved edge. No overlay. */}
          <div className={s.photo}>
            <Image
              src={PICTURE_SRC}
              alt=""
              fill
              // 90 is the highest quality next.config.ts allows (images.qualities); 95 would need a config change.
              quality={90}
              // Below 1024px the whole picture across the card (card width, about the screen's); from 1024px shown at the
              // picture area's height × 2.25 (cropped on the right): ~1030–1080px up to 1099px, ~900–930px from 1100px.
              sizes="(max-width: 1023.98px) 100vw, (max-width: 1099px) 1080px, 940px"
              loading="lazy"
            />
          </div>

          {/* The picture's words, for search engines and screen readers (the lettering itself is in the image). */}
          <div className={s.srOnly}>
            <p>Plan my trip</p>
            <h2>Free itinerary from a local expert</h2>
            <p>Tell us your dream trip. We will draft it in 24 hours.</p>
          </div>

          {/* White form panel; its left edge (top edge on phones) is a curve with an amber rim. */}
          <div className={s.form}>
            {done ? (
              <div className={`animate-fade ${s.done}`}>
                <CircleCheck aria-hidden className="h-14 w-14 text-success" />
                <p className={s.doneTitle}>Request received</p>
                <p className="mt-2 max-w-sm">A destination expert will call you within 2 working hours with a first draft of your itinerary.</p>
                <button type="button" className="btn-outline mt-6" onClick={() => { setDone(false); setStep(0); }}>Plan another trip</button>
              </div>
            ) : (
              <>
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
                        <span className={s.stepLabel}>{label}{i < step && <span className={s.srOnly}> (done)</span>}</span>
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
                        <fieldset aria-label="Trip style">
                          <legend className={s.srOnly}>Trip style</legend>
                          <div className={s.chips}>
                            {/* Two rows below 1024px (Honeymoon, Family, Friends; then Solo, Corporate / MICE); from 1024px
                                the rows are not boxes (display: contents), so the chips flow in one wrapping line as before. */}
                            {[STYLES.slice(0, 3), STYLES.slice(3)].map((row) => (
                              <div key={row[0]![0]} className={s.chipRow}>
                                {row.map(([t, icon]) => (
                                  <label key={t} className={s.chip}>
                                    <input type="radio" name="style" value={t} />
                                    {/* data-t: below 1024px the chip keeps room for its word in the chosen (bolder) weight. */}
                                    <span>{icon}<span className={s.chipText} data-t={t}>{t}</span></span>
                                  </label>
                                ))}
                              </div>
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
                    <button type="submit" className={s.submit}>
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
