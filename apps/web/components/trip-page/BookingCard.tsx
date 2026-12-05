'use client';

import Link from 'next/link';
import { MessageCircle } from 'lucide-react';
import { useId } from 'react';
import { useDest } from '@/components/destination/DestinationContext';
import { useDetail } from '@/components/destination/detail/DetailState';
import { Stepper } from '@/components/destination/ui/Stepper';
import u from '@/components/destination/ui/ui.module.css';
import { WHATSAPP_HREF } from '@/lib/content';
import { ADULTS, CHILDREN, ROOM_LABEL, roomTypesOf } from '@/lib/trip-price';
import { fromPrice, inr, pricesOf } from '@/lib/trips';
import { DateField, PriceLines } from './TripBody';
import { useTrip } from './TripState';
import t from './trip.module.css';

/**
 * The booking card (right column; first in the page below 980px): travel date, adults, children, room type, the price
 * lines and total (quoteTrip, the one price calculation), "Book now" into the booking flow with these choices, and
 * "Get free quote" (the quote form, with the callback form behind it) and WhatsApp.
 */
export function BookingCard() {
  const { pkg, tier } = useDetail();
  const { config } = useDest();
  const { choices, setChoices, bookUrl, openQuoteSheet, quote } = useTrip();
  const id = useId();
  const twin = pricesOf(pkg, tier).twin;
  const rooms = roomTypesOf(pkg, tier);
  return (
    <section className={`${t.box} ${t.book}`} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="sr-only">Book this trip</h2>
      <p className={t.bookFrom}>
        From <strong>{inr(twin)}</strong>
        <small>per adult · twin sharing{pkg.taxes ? ` · taxes ${pkg.taxes}` : ''}</small>
      </p>
      <DateField id={`${id}-date`} value={choices.date} onChange={(date) => setChoices({ date })} />
      <Stepper label="Adults" hint="12+ years" value={choices.adults} min={ADULTS.min} max={ADULTS.max} onChange={(adults) => setChoices({ adults })} />
      <Stepper label="Children" hint="2–11 years" value={choices.children} min={CHILDREN.min} max={CHILDREN.max} onChange={(children) => setChoices({ children })} />
      {choices.children > 0 && (
        <label className={u.check}><input type="checkbox" checked={choices.childBed} onChange={(e) => setChoices({ childBed: e.target.checked })} /> Children need an extra bed</label>
      )}
      {rooms.length > 1 && (
        <div className={`${u.field} ${t.fieldRow}`}>
          <label className={u.label} htmlFor={`${id}-room`}>Room type</label>
          <select id={`${id}-room`} className={u.select} value={choices.room} onChange={(e) => setChoices({ room: e.target.value as typeof choices.room })}>
            {rooms.map((r) => <option key={r} value={r}>{ROOM_LABEL[r]}</option>)}
          </select>
        </div>
      )}
      <div className={t.priceBox} aria-live="polite"><PriceLines quote={quote} choices={choices} discountPct={pkg.discountPct} /></div>
      <Link href={bookUrl} className={`${t.btn} ${t.btnFill} ${t.btnBlock}`}>Book now</Link>
      <p className={t.small}>You can change hotels and add extras on the next step.</p>
      {config.loyalty && <p className={t.small}>Earn {Math.round(fromPrice(pkg) * config.loyalty.pointsPerRupee)} {config.loyalty.name} points</p>}
      <div className={t.bookFoot}>
        <button type="button" className={t.link} onClick={() => openQuoteSheet('package-price-card')}>Get free quote</button>
        <a className={t.wa} href={WHATSAPP_HREF} target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden size={17} /> WhatsApp</a>
      </div>
    </section>
  );
}

/** Phones and tablets: a sticky bar above the site's bottom tab bar with the from-price and "Book now". */
export function PhoneBookBar() {
  const { pkg } = useDetail();
  const { bookUrl } = useTrip();
  return (
    <>
      <div className={t.phoneSpacer} aria-hidden data-noprint />
      <div className={t.phoneBar} data-noprint>
        <p>From <strong>{inr(fromPrice(pkg))}</strong> per adult</p>
        <Link href={bookUrl} className={`${t.btn} ${t.btnFill}`}>Book now</Link>
      </div>
    </>
  );
}
