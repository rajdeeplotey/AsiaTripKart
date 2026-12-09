'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Check, ChevronRight, Heart, Luggage, LogOut, Map, MessageCircle, Tag, User, Users } from 'lucide-react';
import { type CSSProperties, type ReactNode } from 'react';
import type { AccountSummary } from '@/lib/account-types';
import { WHATSAPP_HREF } from '@/lib/content';
import glass from '@/components/glass/glass.module.css';
import { plural } from '@/components/account/names';
import { tint, type Tint } from '@/components/account/window/sections';
import { HeroColour } from './HeroColour';
import s from './account.module.css';

/**
 * The signed-in Account page on phones (docs/account-pages-design "Account", G · logged in, Gentle glass).
 * Every card is Gentle glass over the hero photos' soft colour (HeroColour); no text sits on the background itself.
 * - Profile card: initials (amber, white gap, orange ring), name, email, "Email verified", "Edit"; three small tiles
 *   with real counts only (a count the site does not have is left out).
 * - Next trip card: only when the server sends an upcoming booking; money only as the server's own text (P3).
 * - Lists: only rows whose page exists. "Log out" at the end.
 * - "Edit" opens the frosted "Personal details" sheet (EditSheet).
 *
 * `preview` (/account/preview only): there is no login yet, so there is no customer. The profile is empty until the
 * viewer types details in the sheet (kept in this page only, never stored); trips and travellers are 0; saved trips
 * are the trips saved on this phone; no next trip card.
 */


function Row({ icon, label, note, k, href, onClick, external }: { icon: ReactNode; label: string; note?: string; k: Tint; href?: string; onClick?: () => void; external?: boolean }) {
  const inner = (
    <>
      <span className={s.rowIcon} style={tint(k)} aria-hidden>
        {icon}
      </span>
      <span className={s.rowLabel}>{label}</span>
      {note && <small className={s.rowNote}>{note}</small>}
      <ChevronRight aria-hidden className={s.chev} />
    </>
  );
  if (onClick)
    return (
      <button type="button" className={s.row} onClick={onClick} aria-haspopup="dialog">
        {inner}
      </button>
    );
  if (external)
    return (
      <a className={s.row} href={href} target="_blank" rel="noopener noreferrer">
        {inner}
      </a>
    );
  return (
    <Link className={s.row} href={href!}>
      {inner}
    </Link>
  );
}

export type PhoneProps = { account: AccountSummary; preview: boolean; name: string; initials: string; saved: number; onEdit: () => void; onLogOut: () => void; leaving: boolean };

export function AccountHome({ account, preview, name, initials, saved, onEdit, onLogOut, leaving }: PhoneProps) {
  const tiles = [
    account.counts.upcomingTrips !== null && { icon: <Luggage />, n: account.counts.upcomingTrips, label: plural(account.counts.upcomingTrips, 'Upcoming trip', 'Upcoming trips') },
    { icon: <Heart />, n: saved, label: plural(saved, 'Saved trip', 'Saved trips') },
    account.counts.travellers !== null && { icon: <Users />, n: account.counts.travellers, label: plural(account.counts.travellers, 'Traveller', 'Travellers') },
  ].filter(Boolean) as { icon: ReactNode; n: number; label: string }[];
  const trip = account.nextTrip;

  return (
    <div className={s.page}>
      <HeroColour />
      <div className={s.col}>
        {preview && <p className={`${s.previewNote} ${glass.card}`}>Preview: not a real account. Nothing here is saved.</p>}

        {/* Profile */}
        <section className={`${s.card} ${glass.card}`} aria-label="Your profile">
          <div className={s.me}>
            <span className={s.avatar} aria-hidden>
              {initials || <User />}
            </span>
            <div className={s.who}>
              {name ? (
                <h1 className={s.name}>{name}</h1>
              ) : (
                <h1 className={s.name}>
                  <button type="button" className={s.addName} onClick={onEdit} aria-haspopup="dialog">
                    Add your name
                  </button>
                </h1>
              )}
              {account.email ? <small className={s.email}>{account.email}</small> : preview && <small className={s.email}>No email in the preview</small>}
              {account.email && account.emailVerified && (
                <span className={s.verified}>
                  <Check aria-hidden strokeWidth={2.6} />
                  Email verified
                </span>
              )}
            </div>
            <button type="button" className={s.edit} onClick={onEdit} aria-haspopup="dialog" aria-label="Edit personal details">
              Edit
            </button>
          </div>
          <ul className={s.tiles} style={{ '--n': tiles.length } as CSSProperties}>
            {tiles.map((t) => (
              <li key={t.label} className={s.tile}>
                <span aria-hidden>{t.icon}</span>
                <b>{t.n}</b>
                {t.label}
              </li>
            ))}
          </ul>
        </section>

        {/* Next trip: only with an upcoming booking from the server. */}
        {trip && (
          <section className={`${s.card} ${s.trip} ${glass.card}`} aria-label="Next trip">
            <div className={s.tripTop}>
              {trip.photo && <Image src={trip.photo.src} alt={trip.photo.alt} width={68} height={68} sizes="68px" className={s.tripPhoto} />}
              <div>
                <span className={s.eyebrow}>Next trip · in {trip.daysAway} {plural(trip.daysAway, 'day', 'days')}</span>
                <b className={s.tripName}>{trip.title}</b>
                <small className={s.tripMeta}>
                  {trip.dates} · {trip.travellers}
                </small>
              </div>
            </div>
            {trip.money && (
              <>
                <div className={s.bar} role="img" aria-label={`Paid ${trip.money.paid} of ${trip.money.total}`}>
                  <i style={{ transform: `scaleX(${Math.min(1, Math.max(0, trip.money.paidShare))})` }} />
                </div>
                <div className={s.paid}>
                  <span>
                    Paid <b>{trip.money.paid}</b> of {trip.money.total}
                  </span>
                  <span>Balance by {trip.money.balanceBy}</span>
                </div>
              </>
            )}
            <div className={trip.money ? s.two : s.one}>
              {trip.money && (
                <a className={s.amber} href={trip.money.payHref}>
                  Pay balance {trip.money.balance}
                </a>
              )}
              <Link className={s.light} href={trip.href}>
                Open trip
              </Link>
            </div>
          </section>
        )}

        <nav className={`${s.list} ${glass.card}`} aria-labelledby="acc-mine">
          <h2 id="acc-mine" className={s.lh}>
            My account
          </h2>
          <Row icon={<User />} label="Personal details" k="n" onClick={onEdit} />
        </nav>

        <nav className={`${s.list} ${glass.card}`} aria-labelledby="acc-help">
          <h2 id="acc-help" className={s.lh}>
            Offers and help
          </h2>
          <Row icon={<Tag />} label="Offers for you" k="o" href="/offers" />
          <Row icon={<Map />} label="Plan a custom trip" k="g" href="/#plan-my-trip" />
          <Row icon={<MessageCircle />} label="Help on WhatsApp" k="g" href={WHATSAPP_HREF} external />
        </nav>

        <button type="button" className={`${s.logout} ${glass.card}`} onClick={onLogOut} aria-busy={leaving || undefined}>
          <LogOut aria-hidden />
          Log out
        </button>
      </div>
    </div>
  );
}
