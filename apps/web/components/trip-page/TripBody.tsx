'use client';

import Image from '@/components/ui/Image';
import Link from 'next/link';
import { Bus, Check, Hotel, MapPin, StickyNote, Utensils, X } from 'lucide-react';
import { Fragment, useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { ItineraryDay, Meal, Tier } from '@/data/destinations/types';
import { useDest } from '@/components/destination/DestinationContext';
import { useDetail } from '@/components/destination/detail/DetailState';
import { Place } from '@/components/destination/detail/Overview';
import { Stepper } from '@/components/destination/ui/Stepper';
import u from '@/components/destination/ui/ui.module.css';
import { track } from '@/lib/analytics';
import { ADULTS, CHILDREN, departureDates, fmtLongDate, ROOM_LABEL, roomTypesOf, todayIso, type TripChoices, type TripQuote } from '@/lib/trip-price';
import { beforeDiscount, inr, pricesOf, TIER_LABEL, TIER_STARS, tiersOf } from '@/lib/trips';
import { departuresText, durationText, flightsText, hotelsText, mealCounts, mealsText, routeText, tripTypeText, visaText } from './facts';
import { Row } from './Row';
import { useTrip } from './TripState';
import t from './trip.module.css';

const MEALS: Meal[] = ['Breakfast', 'Lunch', 'Dinner'];
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** Open rows by key, with "expand all". */
function useOpen(initial: string[] = []) {
  const [open, setOpen] = useState(() => new Set(initial));
  const toggle = (k: string) => setOpen((o) => { const n = new Set(o); if (n.has(k)) n.delete(k); else n.add(k); return n; });
  return { open, toggle, setAll: (keys: string[]) => setOpen(new Set(keys)) };
}

/* ── Overview ─────────────────────────────────────────────────────────── */
export function TripOverview() {
  const { pkg } = useDetail();
  const { config } = useDest();
  const parts = pkg.overview ? pkg.overview.split(/\[\[(.+?)\]\]/g) : [];
  const glance: [string, string | null][] = [
    ['Duration', durationText(pkg)],
    ['Route', routeText(pkg)],
    ['Departures', departuresText(pkg)],
    ['Trip type', tripTypeText(pkg)],
    ['Hotels', hotelsText(pkg)],
    ['Meals', mealsText(pkg)],
    ['Flights', flightsText(pkg)],
    ['Visa', visaText(pkg, config)],
  ];
  const rows = glance.filter((r): r is [string, string] => !!r[1]);
  return (
    <section id="overview" className={t.section} aria-labelledby="overview-title">
      <h2 id="overview-title" className={`${t.h2} ${t.hd}`}>Overview</h2>
      {parts.length > 0 ? (
        <p className={t.text}>{parts.map((part, i) => (i % 2 ? <Place key={i} name={part} /> : <Fragment key={i}>{part}</Fragment>))}</p>
      ) : pkg.description ? <p className={t.text}>{pkg.description}</p> : null}
      <h3 className={`${t.h3} ${t.hd}`}>At a glance</h3>
      <dl className={`${t.box} ${t.glance}`}>
        {rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
      {pkg.highlights.length > 0 && (
        <>
          <h3 className={`${t.h3} ${t.hd}`}>Highlights</h3>
          <ul className={t.ticks}>
            {pkg.highlights.map((h) => <li key={h.text}><Check aria-hidden size={18} />{h.text}</li>)}
          </ul>
        </>
      )}
    </section>
  );
}

/* ── Itinerary ────────────────────────────────────────────────────────── */
function DayBody({ day }: { day: ItineraryDay }) {
  const { pkg, tier } = useDetail();
  const hotel = day.overnight === false ? undefined : pkg.hotelsByTier[tier]?.find((h) => h.city === day.location);
  return (
    <>
      <p className={t.dayText}>{day.description}</p>
      <div className={t.dayHas}>
        {day.transfer && <div><Bus aria-hidden size={17} /><div><b>Transfer</b>{day.transfer}</div></div>}
        {hotel && (
          <div><Hotel aria-hidden size={17} /><div><b>Hotel</b>{hotel.name}<span className={t.stars} aria-label={`${hotel.stars} star`}>{'★'.repeat(hotel.stars)}</span> <small>or similar · {day.location}</small></div></div>
        )}
        <div><Utensils aria-hidden size={17} /><div><b>Meals</b>{MEALS.filter((m) => day.meals.includes(m)).join(', ') || 'Own arrangement'}</div></div>
        {day.sightseeing.length > 0 && (
          <div>
            <MapPin aria-hidden size={17} />
            <div>
              <b>Sightseeing</b>
              <ul>{day.sightseeing.map((x) => <li key={x.name}>{x.name} <small>· {x.description}</small></li>)}</ul>
            </div>
          </div>
        )}
        {day.note && <div><StickyNote aria-hidden size={17} /><div><b>Note</b>{day.note}</div></div>}
      </div>
    </>
  );
}

export function TripItinerary() {
  const { pkg } = useDetail();
  const { open, toggle, setAll } = useOpen(['1']);
  const all = pkg.itinerary.map((d) => String(d.day));
  const allOpen = open.size === all.length;
  // Consecutive days in one place share a city header ("PHUKET · 3 nights").
  const groups = useMemo(() => {
    const out: { city: string; days: ItineraryDay[] }[] = [];
    for (const d of pkg.itinerary) {
      const last = out.at(-1);
      if (last && last.city === d.location) last.days.push(d);
      else out.push({ city: d.location, days: [d] });
    }
    return out;
  }, [pkg.itinerary]);
  const nightsIn = (city: string) => pkg.cities.find((c) => c.name === city)?.nights;
  return (
    <section id="itinerary" className={t.section} aria-labelledby="itinerary-title">
      <div className={t.sectionHead}>
        <h2 id="itinerary-title" className={`${t.h2} ${t.hd}`}>Itinerary</h2>
        <button type="button" className={t.link} onClick={() => setAll(allOpen ? [] : all)}>{allOpen ? 'Collapse all days' : 'Expand all days'}</button>
      </div>
      <div className={`${t.box} ${t.rows}`}>
        {groups.map((g, gi) => {
          const n = nightsIn(g.city);
          // A city's header is shown once, where its nights are (a departure day back in a city repeats no header).
          return (
            <Fragment key={`${g.city}-${gi}`}>
              <p className={t.cityRow}>{g.city}{n ? ` · ${plural(n, 'night')}` : ''}</p>
              {g.days.map((d) => (
                <Row key={d.day} id={`day-${d.day}`} open={open.has(String(d.day))} onToggle={() => toggle(String(d.day))} lead={<span className={t.dayNo}>Day {d.day}</span>} title={d.title}>
                  <DayBody day={d} />
                </Row>
              ))}
            </Fragment>
          );
        })}
      </div>
    </section>
  );
}

/* ── What's included ──────────────────────────────────────────────────── */
export function TripIncluded() {
  const { pkg, tier } = useDetail();
  const { config } = useDest();
  const { bookUrl } = useTrip();
  const { open, toggle } = useOpen();
  const sights = [...new Set(pkg.itinerary.flatMap((d) => d.sightseeing.map((x) => x.name)))];
  const transfers = [...new Set(pkg.itinerary.map((d) => d.transfer).filter((x): x is string => !!x))];
  const hotels = pkg.hotelsByTier[tier] ?? [];
  const meals = mealCounts(pkg);
  const details = [
    { key: 'hotels', label: 'Hotels', aside: plural(hotels.length, 'hotel'), items: hotels.map((h) => `${h.nights}N ${h.city}: ${h.name} ${'★'.repeat(h.stars)} (or similar, ${TIER_LABEL[tier]})`) },
    { key: 'sightseeing', label: 'Sightseeing', aside: plural(sights.length, 'tour'), items: sights },
    { key: 'meals', label: 'Meals', aside: meals.length ? meals.join(', ') : pkg.inclusions.meals ? 'Included' : 'Not included', items: meals.length ? meals : pkg.inclusions.meals ? ['Meals as per the package.'] : ['Meals are not included.'] },
    { key: 'transfers', label: 'Transfers', aside: plural(transfers.length, 'transfer'), items: transfers },
    { key: 'flights', label: 'Flights', aside: pkg.flightsIncluded ? 'Included' : 'Not included', items: [pkg.flightsIncluded ? 'Flights are included in this package.' : 'Flights are not included. We can add flights from your city to your quote, or you can book your own.'] },
    { key: 'visa', label: 'Visa', aside: pkg.inclusions.visa ? 'Included' : 'Not included', items: [pkg.inclusions.visa ? `${config.name} visa fee and paperwork are included.` : 'Visa is not included.', config.visaForIndians ?? 'Our visa desk confirms the current entry rule for Indian passport holders for your dates.'] },
  ].filter((g) => g.items.length);
  return (
    <section id="inclusions" className={t.section} aria-labelledby="inclusions-title">
      <h2 id="inclusions-title" className={`${t.h2} ${t.hd}`}>What’s included</h2>
      {/* A trip with only one of the two lists shows it across the box; with neither, no box. */}
      {(pkg.included.length > 0 || pkg.notIncluded.length > 0) && (
      <div className={`${t.box} ${t.inc}`}>
        {pkg.included.length > 0 && (
          <div className={t.yes}>
            <h3 className={`${t.h3} ${t.hd}`}>Included</h3>
            <ul>{pkg.included.map((x) => <li key={x}><Check aria-hidden size={17} />{x}</li>)}</ul>
          </div>
        )}
        {pkg.notIncluded.length > 0 && (
          <div className={t.no}>
            <h3 className={`${t.h3} ${t.hd}`}>Not included</h3>
            <ul>{pkg.notIncluded.map((x) => <li key={x}><X aria-hidden size={15} />{x}</li>)}</ul>
          </div>
        )}
      </div>
      )}
      {pkg.thingsToNote.length > 0 && (
        <div className={t.good}>
          <h3 className={`${t.h3} ${t.hd}`}>Good to know</h3>
          <ul>{pkg.thingsToNote.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
      )}
      <h3 className={`${t.h3} ${t.hd}`}>Full details</h3>
      <div className={`${t.box} ${t.rows}`}>
        {details.map((g) => (
          <Row key={g.key} id={`inc-${g.key}`} open={open.has(g.key)} onToggle={() => toggle(g.key)} title={g.label} aside={g.aside}>
            <ul className={t.list}>{g.items.map((it) => <li key={it}>{it}</li>)}</ul>
          </Row>
        ))}
      </div>
      {pkg.addOns.length > 0 && (
        <>
          <h3 className={`${t.h3} ${t.hd}`}>Make it yours</h3>
          <div className={`${t.box} ${t.rows}`}>
            {pkg.addOns.map((a) => (
              <div key={a.title} className={t.addon}>
                <strong>{a.title}</strong>
                <span>{a.detail}</span>
                {a.fromPrice ? <b>from {inr(a.fromPrice)} pp</b> : null}
              </div>
            ))}
            <div className={t.addonFoot}>
              <Link href={bookUrl} className={`${t.btn} ${t.btnFill}`} onClick={() => track('quote_step', { step: 'customise', package: pkg.slug })}>Customise and book</Link>
            </div>
          </div>
        </>
      )}
    </section>
  );
}

/* ── Hotels & prices ──────────────────────────────────────────────────── */
function TierTabs({ idBase, setTier }: { idBase: string; setTier: (t: Tier) => void }) {
  const { pkg, tier } = useDetail();
  const tiers = tiersOf(pkg);
  if (tiers.length < 2) return null;
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = tiers[(i + d + tiers.length) % tiers.length]!;
    setTier(next);
    // Focus never scrolls the page (the tabs are on screen; a tab row may only scroll sideways in itself).
    document.getElementById(`${idBase}-tab-${next}`)?.focus({ preventScroll: true });
  };
  return (
    // --n / --i: below 1024px the tabs are equal and one 2px line slides under the chosen one (trip.module.css .tierLine).
    <div className={t.tiers} role="tablist" aria-label="Hotel tier" style={{ '--n': tiers.length, '--i': Math.max(0, tiers.indexOf(tier)) } as React.CSSProperties}>
      {tiers.map((x, i) => (
        <button key={x} id={`${idBase}-tab-${x}`} type="button" role="tab" aria-selected={tier === x} aria-controls={`${idBase}-panel`} tabIndex={tier === x ? 0 : -1} onClick={() => setTier(x)} onKeyDown={(e) => onKey(e, i)}>
          {TIER_LABEL[x]} <small>({TIER_STARS[x]}★)</small>
        </button>
      ))}
      <span className={t.tierLine} aria-hidden />
    </div>
  );
}

/** The travel-date field: the trip's upcoming fixed dates, or any date from today for daily departures. */
export function DateField({ id, value, onChange }: { id: string; value: string; onChange: (d: string) => void }) {
  const { pkg } = useDetail();
  const dates = departureDates(pkg);
  return (
    // fieldRow: in the booking box below 1024px the label and the field share one 44px row (trip.module.css).
    <div className={`${u.field} ${t.fieldRow}`}>
      <label className={u.label} htmlFor={id}>Travel date</label>
      {dates ? (
        dates.length ? (
          <select id={id} className={u.select} value={value} onChange={(e) => onChange(e.target.value)}>
            {dates.map((d) => <option key={d} value={d}>{fmtLongDate(d)}</option>)}
          </select>
        ) : <p className={t.small}>New departures are being added. Ask us for dates.</p>
      ) : (
        <input id={id} className={u.input} type="date" min={todayIso()} value={value} onChange={(e) => onChange(e.target.value)} />
      )}
    </div>
  );
}

/** Price lines for a quote (quoteTrip), as in the price calculator: the trip page and the booking flow show these. */
export function PriceLines({ quote, choices, discountPct }: { quote: TripQuote; choices: TripChoices; discountPct?: number }) {
  const { adults, children, childBed } = choices;
  return (
    <dl>
      <div><dt>{inr(quote.adult)} × {plural(adults, 'adult')} <small>({ROOM_LABEL[quote.roomType].toLowerCase()})</small></dt><dd>{inr(quote.base)}</dd></div>
      {children > 0 && (quote.child !== null
        ? <div><dt>{inr(quote.child)} × {plural(children, 'child', 'children')} <small>({childBed ? 'with bed' : 'no bed'})</small></dt><dd>{inr(quote.kids)}</dd></div>
        : <div><dt>{plural(children, 'child', 'children')}</dt><dd><small>price on request</small></dd></div>)}
      {quote.extras.map((x) => (
        <div key={x.title}><dt>{x.title} <small>{x.pp ? `(${inr(x.pp)} × ${adults + children})` : ''}</small></dt><dd>{x.pp ? inr(x.amount) : <small>on request</small>}</dd></div>
      ))}
      {quote.saved > 0 && <div className={t.saved}><dt>{discountPct}% discount applied</dt><dd>−{inr(quote.saved)}</dd></div>}
      {quote.taxes > 0 && <div><dt>GST ({quote.gstPct}%)</dt><dd>{inr(quote.taxes)}</dd></div>}
      <div className={t.total}><dt>Total</dt><dd>{inr(quote.total)}</dd></div>
    </dl>
  );
}

/** The price calculator (its fields and rules as before), on the shared choices; its button opens the booking flow. */
function TripCalculator({ setTier }: { setTier: (t: Tier) => void }) {
  const { pkg, tier } = useDetail();
  const { choices, setChoices, bookUrl, quote } = useTrip();
  const id = useId();
  const tiers = tiersOf(pkg);
  const rooms = roomTypesOf(pkg, tier);
  return (
    <div id="calculator" className={`${t.box} ${t.boxPad} ${t.calc}`}>
      <div className={t.fields}>
        <h3 className={`${t.h3} ${t.hd}`}>Price calculator</h3>
        <DateField id={`${id}-date`} value={choices.date} onChange={(date) => setChoices({ date })} />
        {pkg.departures?.kind === 'daily' && <p className={t.small}>Daily departures: same price on any date in the season shown.</p>}
        <Stepper label="Adults" hint="12+ years" value={choices.adults} min={ADULTS.min} max={ADULTS.max} onChange={(adults) => setChoices({ adults })} />
        <Stepper label="Children" hint="2–11 years" value={choices.children} min={CHILDREN.min} max={CHILDREN.max} onChange={(children) => setChoices({ children })} />
        {choices.children > 0 && (
          <label className={u.check}><input type="checkbox" checked={choices.childBed} onChange={(e) => setChoices({ childBed: e.target.checked })} /> Children need an extra bed</label>
        )}
        <div className={t.two}>
          <div className={u.field}>
            <label className={u.label} htmlFor={`${id}-room`}>Room type</label>
            <select id={`${id}-room`} className={u.select} value={choices.room} onChange={(e) => setChoices({ room: e.target.value as typeof choices.room })}>
              {rooms.map((r) => <option key={r} value={r}>{ROOM_LABEL[r]}</option>)}
            </select>
          </div>
          <div className={u.field}>
            <label className={u.label} htmlFor={`${id}-tier`}>Hotel tier</label>
            <select id={`${id}-tier`} className={u.select} value={tier} onChange={(e) => setTier(e.target.value as Tier)}>
              {tiers.map((x) => <option key={x} value={x}>{TIER_LABEL[x]} ({TIER_STARS[x]}★)</option>)}
            </select>
          </div>
        </div>
      </div>
      <div className={t.priceBox} aria-live="polite">
        <PriceLines quote={quote} choices={choices} discountPct={pkg.discountPct} />
        <p className={t.small}>TCS is collected as per current rules and can be claimed back against income tax. Final price is confirmed with hotel availability.</p>
        <Link href={bookUrl} className={`${t.btn} ${t.btnFill} ${t.btnBlock}`} onClick={() => track('quote_step', { step: 'calculator', package: pkg.slug })}>Book this trip</Link>
      </div>
    </div>
  );
}

/** One tier's hotels and prices per person (the two halves of the box). */
function TierPanel({ tier }: { tier: Tier }) {
  const { pkg } = useDetail();
  const { config, img } = useDest();
  const prices = pricesOf(pkg, tier);
  const hotels = pkg.hotelsByTier[tier] ?? [];
  const rows: [string, number | undefined][] = [['Twin sharing', prices.twin], ['Triple sharing', prices.triple], ['Single room', prices.single], ['Child with bed', prices.childWithBed], ['Child without bed', prices.childNoBed]];
  return (
    <>
      {hotels.length > 0 && (
        <div>
          <h3 className={`${t.h3} ${t.hd}`}>Your hotels</h3>
          <ul className={t.hotels}>
            {hotels.map((h) => {
              const key = config.places[h.city]?.image;
              const im = key ? img(key) : null;
              return (
                <li key={h.city + h.name}>
                  <span className={t.thumb}>{im && <Image src={im.src} alt="" fill sizes="114px" />}</span>
                  <span>
                    <strong>{h.name}<span className={t.stars} aria-label={`${h.stars} star`}>{'★'.repeat(h.stars)}</span></strong>
                    <small>{plural(h.nights, 'night')} · {h.city}</small>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      <div>
        <h3 className={`${t.h3} ${t.hd}`}>Price per person</h3>
        <table className={t.ppTable}>
          <caption className="sr-only">{TIER_LABEL[tier]} prices per person</caption>
          <tbody>
            {rows.filter(([, v]) => v).map(([label, v]) => (
              <tr key={label}><th scope="row">{label}</th><td>{pkg.discountPct ? <s>{inr(beforeDiscount(v!, pkg.discountPct))}</s> : null}{inr(v!)}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

const PUSH_MS = 280;

export function TripHotels() {
  const { pkg, tier, setTier: pickTier } = useDetail();
  const idBase = useId();
  // Below 1024px, choosing a category never moves the heading, the tabs or anything above them. A category change also
  // changes text ABOVE this section (the open itinerary day names that category's hotel, which may wrap to one more
  // line), and the browser's scroll anchoring did not always make up for it (its anchor could be in the hotel list that
  // is replaced), so the page jumped. So: the heading's place on screen is noted just before the change and put back
  // right after layout (and once more on the next frame), and scroll anchoring is off for the changing box (CSS).
  const headRef = useRef<HTMLHeadingElement>(null);
  const holdAt = useRef<number | null>(null);
  const setTier = useCallback((x: Tier) => {
    const h = headRef.current;
    holdAt.current = h && window.matchMedia('(max-width: 1023.98px)').matches ? h.getBoundingClientRect().top : null;
    pickTier(x);
  }, [pickTier]);
  useLayoutEffect(() => {
    const at = holdAt.current;
    holdAt.current = null;
    if (at === null) return;
    const keep = () => {
      const h = headRef.current;
      if (!h) return;
      const d = h.getBoundingClientRect().top - at;
      if (Math.abs(d) > 0.1) window.scrollBy({ top: d, behavior: 'instant' });
    };
    keep();
    const raf = requestAnimationFrame(keep);
    return () => cancelAnimationFrame(raf);
  }, [tier]);
  const tiers = tiersOf(pkg);
  const multi = tiers.length > 1;
  // Below 1024px a new category PUSHES in (prompt M5): the old hotels move out to the left as the new ones come in from
  // the right (280ms), always to the left; both share one grid cell, so the box keeps its height. Desktop switches at
  // once, as before. A sideways swipe on the box picks the next or the previous category.
  const [out, setOut] = useState<{ tier: Tier; n: number } | null>(null);
  const shownTier = useRef(tier);
  useEffect(() => {
    if (shownTier.current === tier) return;
    const from = shownTier.current;
    shownTier.current = tier;
    const push = window.matchMedia('(max-width: 1023.98px)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!push) return;
    setOut({ tier: from, n: Date.now() });
    const timer = window.setTimeout(() => setOut(null), PUSH_MS + 40);
    return () => window.clearTimeout(timer);
  }, [tier]);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (e: React.TouchEvent) => { const p = e.touches[0]; swipe.current = p ? { x: p.clientX, y: p.clientY } : null; };
  const onTouchEnd = (e: React.TouchEvent) => {
    const st = swipe.current;
    const p = e.changedTouches[0];
    swipe.current = null;
    if (!st || !p || !multi) return;
    const dx = p.clientX - st.x, dy = p.clientY - st.y;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const i = tiers.indexOf(tier);
    const next = tiers[(i + (dx < 0 ? 1 : -1) + tiers.length) % tiers.length]!;
    setTier(next);
  };
  return (
    <section id="hotels" className={t.section} aria-labelledby="hotels-title">
      {/* The section's earlier id, kept so #prices links (shared links) still land here. */}
      <span id="prices" className={t.anchor} aria-hidden />
      <h2 ref={headRef} id="hotels-title" className={`${t.h2} ${t.hd}`}>Hotels &amp; prices</h2>
      <TierTabs idBase={idBase} setTier={setTier} />
      <div
        id={`${idBase}-panel`} role={multi ? 'tabpanel' : undefined} aria-labelledby={multi ? `${idBase}-tab-${tier}` : undefined}
        className={`${t.box} ${t.hpBox}`} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}
      >
        {/* Below 1024px the other categories lie invisibly in the same cell, so the box is always as tall as the tallest
            one and never changes height (hidden from 1024px, where the box fits its own category as before). */}
        {multi && tiers.filter((x) => x !== tier && x !== out?.tier).map((x) => <div key={`ghost-${x}`} className={`${t.hp} ${t.ghost}`} aria-hidden inert><TierPanel tier={x} /></div>)}
        {out && <div key={`out-${out.n}`} className={`${t.hp} ${t.pushOut}`} aria-hidden inert><TierPanel tier={out.tier} /></div>}
        <div key={`in-${tier}`} className={`${t.hp}${out ? ` ${t.pushIn}` : ''}`}><TierPanel tier={tier} /></div>
      </div>
      <p className={t.small}>Hotels are subject to availability; a similar category may be provided. Photos show the destination, not the hotel.</p>
      <TripCalculator setTier={setTier} />
    </section>
  );
}

export function TripPolicies() {
  const { pkg } = useDetail();
  const { config } = useDest();
  const { open, toggle } = useOpen();
  const sections = [...config.importantInfo, { title: 'Things to note', items: [...pkg.thingsToNote, 'Hotels are subject to availability; a similar category may be provided.'] }];
  return (
    <section id="policies" className={t.section} aria-labelledby="policies-title">
      {/* The section's earlier id, kept so shared #info links still land here. */}
      <span id="info" className={t.anchor} aria-hidden />
      <h2 id="policies-title" className={`${t.h2} ${t.hd}`}>Policies</h2>
      <div className={`${t.box} ${t.rows}`}>
        {sections.map((sec) => (
          <Row key={sec.title} id={`policy-${sec.title.toLowerCase().replace(/[^a-z]+/g, '-')}`} open={open.has(sec.title)} onToggle={() => toggle(sec.title)} title={sec.title}>
            <ul className={t.list}>{sec.items.map((it) => <li key={it}>{it}</li>)}</ul>
          </Row>
        ))}
      </div>
    </section>
  );
}

export function TripFaqs() {
  const { pkg } = useDetail();
  const { open, toggle } = useOpen(['0']);
  if (!pkg.faq.length) return null;
  return (
    <section id="faqs" className={t.section} aria-labelledby="faqs-title">
      <span id="package-faq" className={t.anchor} aria-hidden />
      <h2 id="faqs-title" className={`${t.h2} ${t.hd}`}>FAQs</h2>
      <div className={`${t.box} ${t.rows}`}>
        {pkg.faq.map((f, i) => (
          <Row key={f.q} id={`faq-${i}`} open={open.has(String(i))} onToggle={() => toggle(String(i))} title={f.q}>
            <p className={t.dayText}>{f.a}</p>
          </Row>
        ))}
      </div>
    </section>
  );
}
