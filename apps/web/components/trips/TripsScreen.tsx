import Image from 'next/image';
import Link from 'next/link';
import { CalendarDays, CreditCard, Luggage, MessageCircle } from 'lucide-react';
import g from '@/components/glass/glass.module.css';
import { PHONE_BANNER_SIZES } from '@/components/glass/phone-sizes';
import u from '@/components/destination/ui/ui.module.css';
import { TopPickCards } from '@/components/tour-packages/TopPickCards';
import type { ListingTrip } from '@/components/tour-packages/filters';
import { ELNIDO_BANNER } from '@/lib/phone-banner';
import t from './trips.module.css';

/**
 * My trips (/trips): the task bar's "Trips". The phone design "Trips" (docs/account-pages-design), only these states
 * for now; the full Trips page is a later part.
 * - out: signed out. The El Nido banner "Log in to see your trips" and "Log in with email", which opens the login
 *   (/account) and comes back here afterwards.
 * - empty: signed in, nothing booked. "No trips yet", "Explore trips" and ideas for a first trip.
 * - booked: signed in with bookings. A short card that opens them in the account.
 * There is no login system in this copy yet, so everyone sees "out" (and the login page says it is not switched on).
 * From 1024px the phone view is hidden and a plain "My trips" block shows the same words and button.
 */
export type TripsState =
  | { state: 'out' }
  | { state: 'empty'; ideas: ListingTrip[] }
  | { state: 'booked'; count: number; href: string };

const LOGIN = `/account?next=${encodeURIComponent('/trips')}`;

function Ban({ eyebrow, lead, accent, line }: { eyebrow: string; lead: string; accent: string; line: string }) {
  return (
    <section className={t.ban} aria-labelledby="trips-h1" data-photo>
      <Image src={ELNIDO_BANNER.src} alt="" fill priority fetchPriority="high" sizes={PHONE_BANNER_SIZES} style={{ objectPosition: ELNIDO_BANNER.position }} />
      <div className={`${t.cap} ${g.caption}`} data-glass="caption">
        <div className={t.capText}>
          <p className={t.eyb}>{eyebrow}</p>
          <h1 id="trips-h1" className={t.t1}>{lead} <em>{accent}</em></h1>
          <p className={t.sub}>{line}</p>
        </div>
      </div>
    </section>
  );
}

export function TripsScreen(props: TripsState) {
  const desk =
    props.state === 'out'
      ? { text: 'Log in to see your bookings, payments and vouchers. No password: we send a 6-number code.', href: LOGIN, label: 'Log in with email' }
      : props.state === 'empty'
        ? { text: 'When you book a trip, it appears here with your dates, payments and vouchers.', href: '/tour-packages', label: 'Explore trips' }
        : { text: `You have ${props.count} ${props.count === 1 ? 'trip' : 'trips'} booked.`, href: props.href, label: 'Open my trips' };
  return (
    <>
      <div className={t.root}>
        {props.state === 'out' && (
          <>
            <Ban eyebrow="My trips" lead="Log in to see" accent="your trips" line="Your bookings, payments and vouchers are kept safely in your account." />
            <div className={t.pad}>
              <Link href={LOGIN} className={`${t.big} ${t.navy} ${t.lift}`}>Log in with email</Link>
              <p className={t.note}>No password. We send a 6-number code.</p>
              <ul className={t.why}>
                <li><CalendarDays size={18} aria-hidden />Your dates and payments in one place</li>
                <li><CreditCard size={18} aria-hidden />Invoice and vouchers to download</li>
                <li><MessageCircle size={18} aria-hidden />Help on WhatsApp for every trip</li>
              </ul>
            </div>
          </>
        )}
        {props.state === 'empty' && (
          <>
            <Ban eyebrow="My trips" lead="No trips" accent="yet" line="When you book a trip, it appears here with your dates, payments and vouchers." />
            <div className={t.pad}>
              <div className={`${t.two} ${t.lift}`}>
                <Link href="/tour-packages" className={t.big}>Explore trips</Link>
                <Link href="/#plan-my-trip" className={`${t.big} ${t.white}`}>Plan a custom trip</Link>
              </div>
              {props.ideas.length > 0 && (
                <section aria-labelledby="trips-ideas">
                  <h2 id="trips-ideas" className={t.sh2}>Ideas for your <em>first trip</em></h2>
                  <TopPickCards trips={props.ideas} idBase="trips-i" />
                </section>
              )}
            </div>
          </>
        )}
        {props.state === 'booked' && (
          <>
            <Ban eyebrow="My trips" lead="Your" accent="trips" line="Your bookings, with their invoices and vouchers." />
            <div className={t.pad}>
              <Link href={props.href} className={`${t.big} ${t.navy} ${t.lift}`}>
                <Luggage size={18} aria-hidden /> {props.count} {props.count === 1 ? 'trip' : 'trips'} booked · Open
              </Link>
            </div>
          </>
        )}
      </div>
      <div className={t.desk}>
        <section className="container-av" style={{ paddingBlock: '40px 72px' }}>
          <h1 className={u.h2} style={{ margin: 0 }}>My trips</h1>
          <div className="card" style={{ marginTop: 20, padding: 24, display: 'grid', gap: 14, justifyItems: 'start' }}>
            <p style={{ margin: 0 }}>{desk.text}</p>
            <Link href={desk.href} className={`${u.btn} ${u.btnOutline}`}>{desk.label}</Link>
          </div>
        </section>
      </div>
    </>
  );
}
