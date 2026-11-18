'use client';

import Image from 'next/image';
import { CalendarDays, CheckCircle2, ChevronDown, MessageCircle } from 'lucide-react';
import { useId, useMemo, useState } from 'react';
import type { RoomType, Tier } from '@/data/destinations/types';
import { useDest } from '../DestinationContext';
import { WHATSAPP_HREF } from '@/lib/content';
import { checkContact, sendLead } from '@/lib/enquiry';
import { track } from '@/lib/analytics';
import { beforeDiscount, inr, pricesOf, TIER_LABEL, TIER_STARS, tiersOf, wasPrice } from '@/lib/trips';
import { ContactFields, EMPTY_CONTACT, type Contact } from '../ui/ContactFields';
import { Stepper } from '../ui/Stepper';
import { useDetail } from './DetailState';
import { scrollToId } from './scroll';
import u from '../ui/ui.module.css';
import s from './detail.module.css';

const ROOM_LABEL: Record<RoomType, string> = { twin: 'Twin sharing', triple: 'Triple sharing', single: 'Single room' };
const fmtDay = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

/** Tier tabs: tiers that exist for this package only. Arrow keys move between tabs. */
function TierTabs({ idBase }: { idBase: string }) {
  const { pkg, tier, setTier } = useDetail();
  const tiers = tiersOf(pkg);
  if (tiers.length < 2) return null;
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = tiers[(i + d + tiers.length) % tiers.length]!;
    setTier(next);
    document.getElementById(`${idBase}-tab-${next}`)?.focus();
  };
  return (
    <div className={s.tiers} role="tablist" aria-label="Hotel tier">
      {tiers.map((t, i) => (
        <button key={t} id={`${idBase}-tab-${t}`} type="button" role="tab" aria-selected={tier === t} aria-controls={`${idBase}-panel`} tabIndex={tier === t ? 0 : -1}
          className={tier === t ? s.tierOn : undefined} onClick={() => setTier(t)} onKeyDown={(e) => onKey(e, i)}>
          {TIER_LABEL[t]} <small>({TIER_STARS[t]}★)</small>
        </button>
      ))}
    </div>
  );
}

function Calculator() {
  const { pkg, tier, setTier, openQuote } = useDetail();
  const id = useId();
  const { config } = useDest();
  const tiers = tiersOf(pkg);
  const fixed = pkg.departures?.kind === 'fixed' ? pkg.departures : null;
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = fixed ? fixed.dates.filter((d) => d >= today) : [];
  const [date, setDate] = useState(upcoming[0] ?? '');
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [childBed, setChildBed] = useState(true);
  const prices = pricesOf(pkg, tier);
  const rooms = (['twin', 'triple', 'single'] as RoomType[]).filter((r) => prices[r]);
  const [room, setRoom] = useState<RoomType>('twin');
  const roomType = rooms.includes(room) ? room : 'twin';

  const calc = useMemo(() => {
    // A fixed departure can carry its own price (for the default tier); other tiers move by the same ratio.
    const datePrice = fixed?.prices?.[date];
    const ratio = datePrice ? datePrice / pricesOf(pkg, pkg.defaultTier).twin : 1;
    const adult = Math.round((prices[roomType] ?? prices.twin) * ratio);
    const childRate = childBed ? prices.childWithBed : prices.childNoBed;
    const child = childRate ? Math.round(childRate * ratio) : null;
    const base = adult * adults;
    const kids = child !== null ? child * children : 0;
    const subtotal = base + kids;
    const saved = pkg.discountPct ? (beforeDiscount(adult, pkg.discountPct) - adult) * adults + (child !== null ? (beforeDiscount(child, pkg.discountPct) - child) * children : 0) : 0;
    const taxes = pkg.taxes === 'extra' ? Math.round(subtotal * config.gstRate) : 0;
    return { adult, child, base, kids, subtotal, saved, taxes, total: subtotal + taxes };
  }, [fixed, date, pkg, prices, roomType, childBed, adults, children]);

  return (
    <div id="calculator" className={s.calc}>
      <h3 className={s.calcTitle}>Price <em>calculator</em></h3>
      <div className={s.calcGrid}>
        <div className={s.calcInputs}>
          {fixed ? (
            <fieldset className={s.dateChips}>
              <legend className={u.label}>Departure date</legend>
              {upcoming.length ? upcoming.map((d) => {
                const p = fixed.prices?.[d] ?? pricesOf(pkg, pkg.defaultTier).twin;
                return (
                  <label key={d} className={date === d ? s.dateOn : undefined}>
                    <input type="radio" name={`${id}-date`} checked={date === d} onChange={() => setDate(d)} />
                    <span>{fmtDay(d)}</span><b>{inr(p)}</b>
                  </label>
                );
              }) : <p className={s.small}>New departures are being added. Ask us for dates.</p>}
            </fieldset>
          ) : (
            <div className={u.field}>
              <label className={u.label} htmlFor={`${id}-date`}><CalendarDays aria-hidden size={15} style={{ verticalAlign: '-2px' }} /> Travel date</label>
              <input id={`${id}-date`} className={u.input} type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} />
              <p className={s.small}>Daily departures: same price on any date in the season shown.</p>
            </div>
          )}
          <Stepper label="Adults" hint="12+ years" value={adults} min={1} max={20} onChange={setAdults} />
          <Stepper label="Children" hint="2–11 years" value={children} max={10} onChange={setChildren} />
          {children > 0 && (
            <label className={u.check}><input type="checkbox" checked={childBed} onChange={(e) => setChildBed(e.target.checked)} /> Children need an extra bed</label>
          )}
          <div className={s.twoCol}>
            <div className={u.field}>
              <label className={u.label} htmlFor={`${id}-room`}>Room type</label>
              <select id={`${id}-room`} className={u.select} value={roomType} onChange={(e) => setRoom(e.target.value as RoomType)}>
                {rooms.map((r) => <option key={r} value={r}>{ROOM_LABEL[r]}</option>)}
              </select>
            </div>
            <div className={u.field}>
              <label className={u.label} htmlFor={`${id}-tier`}>Hotel tier</label>
              <select id={`${id}-tier`} className={u.select} value={tier} onChange={(e) => setTier(e.target.value as Tier)}>
                {tiers.map((t) => <option key={t} value={t}>{TIER_LABEL[t]} ({TIER_STARS[t]}★)</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className={s.breakdown} aria-live="polite">
          <dl>
            <div><dt>{inr(calc.adult)} × {adults} {adults === 1 ? 'adult' : 'adults'} <small>({ROOM_LABEL[roomType].toLowerCase()})</small></dt><dd>{inr(calc.base)}</dd></div>
            {children > 0 && (calc.child !== null
              ? <div><dt>{inr(calc.child)} × {children} {children === 1 ? 'child' : 'children'} <small>({childBed ? 'with bed' : 'no bed'})</small></dt><dd>{inr(calc.kids)}</dd></div>
              : <div><dt>{children} {children === 1 ? 'child' : 'children'}</dt><dd><small>price on request</small></dd></div>)}
            {calc.saved > 0 && <div className={s.saved}><dt>{pkg.discountPct}% discount applied</dt><dd>−{inr(calc.saved)}</dd></div>}
            {calc.taxes > 0 && <div><dt>GST ({Math.round(config.gstRate * 100)}%)</dt><dd>{inr(calc.taxes)}</dd></div>}
            <div className={s.total}><dt>Total</dt><dd>{inr(calc.total)}</dd></div>
          </dl>
          <p className={s.small}>TCS is collected as per current rules and can be claimed back against income tax. Final price is confirmed with hotel availability.</p>
          <button type="button" className={`${u.btn} ${u.btnPrimary} ${u.btnBlock}`}
            onClick={() => { track('quote_step', { step: 'calculator', package: pkg.slug }); openQuote('package-calculator', { tier, roomType, estimate: calc.total, adults, children }); }}>
            {config.bookingEnabled ? 'Book now' : 'Get this exact quote'}
          </button>
        </div>
      </div>
    </div>
  );
}

/** "Choose your hotel tier": price table by room type + hotels per city for the chosen tier, then the calculator. */
export function HotelsPrices() {
  const { pkg, tier } = useDetail();
  const { config, img } = useDest();
  const idBase = useId();
  const prices = pricesOf(pkg, tier);
  const hotels = pkg.hotelsByTier[tier] ?? [];
  const rows: [string, number | undefined][] = [['Twin sharing', prices.twin], ['Triple sharing', prices.triple], ['Single room', prices.single], ['Child with bed (2–11)', prices.childWithBed], ['Child without bed (2–11)', prices.childNoBed]];
  return (
    <section id="hotels" className={s.section} aria-labelledby="prices-title">
      {/* The section's earlier id, kept so #prices links (the hero's "See prices" button, shared links) still land here. */}
      <span id="prices" className={s.anchor} aria-hidden />
      <p className={u.kicker}>Hotels & prices</p>
      <h2 id="prices-title" className={u.h2}>Choose your hotel <em>tier</em></h2>
      <TierTabs idBase={idBase} />
      <div id={`${idBase}-panel`} role={tiersOf(pkg).length > 1 ? 'tabpanel' : undefined} aria-labelledby={tiersOf(pkg).length > 1 ? `${idBase}-tab-${tier}` : undefined} className={s.tierPanel}>
        <table className={s.priceTable}>
          <caption className="sr-only">{TIER_LABEL[tier]} prices per person</caption>
          <thead><tr><th scope="col">Room type</th><th scope="col">Price per person</th></tr></thead>
          <tbody>
            {rows.filter(([, v]) => v).map(([label, v]) => (
              <tr key={label}><th scope="row">{label}</th><td>{pkg.discountPct ? <s>{inr(beforeDiscount(v!, pkg.discountPct))}</s> : null} <strong>{inr(v!)}</strong></td></tr>
            ))}
          </tbody>
        </table>
        <ul className={s.hotelList}>
          {hotels.map((h) => {
            const cityImg = config.places[h.city]?.image;
            const im = cityImg ? img(cityImg) : null;
            return (
              <li key={h.city + h.name}>
                <span className={`${s.hotelThumb} ${u.shimmer}`}>{im && <Image src={im.src} alt="" fill sizes="96px" />}<em>{h.city}</em></span>
                <span>
                  <strong>{h.name}</strong>
                  <span className={s.stars} aria-label={`${h.stars} star`}>{'★'.repeat(h.stars)}</span>
                  <small>{h.nights} {h.nights === 1 ? 'night' : 'nights'} · {h.city}</small>
                </span>
              </li>
            );
          })}
        </ul>
        <p className={s.small}>Hotels are subject to availability; a similar category may be provided. Photos show the destination, not the hotel.</p>
      </div>
      <Calculator />
    </section>
  );
}

/** Desktop sticky price card: tier, price, calculate / quote, "Want us to call you?" mini form, WhatsApp. */
export function PriceCard() {
  const { pkg, tier, setTier, openQuote } = useDetail();
  const { config } = useDest();
  const id = useId();
  const twin = pricesOf(pkg, tier).twin;
  const hasTiers = tiersOf(pkg).length > 0;
  const [c, setC] = useState<Contact>(EMPTY_CONTACT);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [ref, setRef] = useState('');
  const [busy, setBusy] = useState(false);
  // The callback form opens on demand, so the sticky card stays shorter than the screen.
  const [callOpen, setCallOpen] = useState(false);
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
    <section className={s.priceCard} aria-label="Price and enquiry">
      {tiersOf(pkg).length > 1 && (
        <div className={u.field}>
          <label className={u.label} htmlFor={`${id}-tier`}>Hotel tier</label>
          <select id={`${id}-tier`} className={u.select} value={tier} onChange={(e) => setTier(e.target.value as Tier)}>
            {tiersOf(pkg).map((t) => <option key={t} value={t}>{TIER_LABEL[t]} ({TIER_STARS[t]}★)</option>)}
          </select>
        </div>
      )}
      <div className={s.pcPrice}>
        {pkg.discountPct ? <p className={s.pcWas}><s>{inr(wasPrice(pkg, twin))}</s> <span className={`${u.pill} ${u.pillAccent}`}>{pkg.discountPct}% OFF</span></p> : null}
        <p className={s.pcNow}><strong>{inr(twin)}</strong></p>
        <p className={s.small}>{pkg.taxes ? <>starting price per adult · twin sharing · taxes {pkg.taxes}</> : 'starting price per adult · twin sharing'}</p>
      </div>
      {hasTiers ? (
        <>
          <button type="button" className={`${u.btn} ${u.btnPrimary} ${u.btnBlock}`} onClick={() => scrollToId('calculator')}>Calculate price</button>
          <button type="button" className={`${u.btn} ${u.btnOutline} ${u.btnBlock}`} onClick={() => openQuote('package-price-card')}>Get free quote</button>
        </>
      ) : (
        // No price calculator without tier prices: the quote form gives the exact price.
        <button type="button" className={`${u.btn} ${u.btnPrimary} ${u.btnBlock}`} onClick={() => openQuote('package-price-card')}>Get free quote</button>
      )}
      {config.loyalty && <p className={s.small}>Earn {Math.round(twin * config.loyalty.pointsPerRupee)} {config.loyalty.name} points</p>}
      <hr className={u.hair} />
      <button type="button" className={s.pcToggle} aria-expanded={callOpen} aria-controls={`${id}-call`} onClick={() => setCallOpen(!callOpen)}>
        Want us to call you? <ChevronDown aria-hidden size={18} />
      </button>
      {ref ? (
        <p className={s.pcDone} role="status"><CheckCircle2 aria-hidden size={18} /> Thanks! Reference <strong>{ref}</strong></p>
      ) : !callOpen ? null : (
        <form id={`${id}-call`} onSubmit={submit} noValidate className={s.pcForm}>
          <ContactFields value={c} onChange={setC} errors={errors} withName={false} compact />
          {errors.form && <p className={u.error} role="alert">{errors.form}</p>}
          <button type="submit" className={`${u.btn} ${u.btnGold} ${u.btnBlock}`} disabled={busy}>{busy ? 'Sending…' : 'Get a callback'}</button>
        </form>
      )}
      <a className={s.pcWa} href={WHATSAPP_HREF} target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden size={18} /> Chat on WhatsApp</a>
    </section>
  );
}
