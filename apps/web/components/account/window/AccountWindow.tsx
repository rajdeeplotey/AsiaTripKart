'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Check, ChevronRight, Heart, LogOut, Map, MessageCircle, Tag, User, X } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import Image from '@/components/ui/Image';
import type { AccountSummary, NextTrip } from '@/lib/account-types';
import { WHATSAPP_HREF } from '@/lib/content';
import { useWishlist, type WishItem } from '@/lib/wishlist';
import { inr, sortSaved } from '@/components/wishlist/use-wishlist-page';
import { firstNameOf, plural } from '@/components/account/names';
import { getUi, GROW_EASE, GROW_MS, onFoldShape, setUi, takeGrowFrom, type Shape } from './account-ui';
import { sectionHref, tint, type SectionKey, type Tint } from './sections';
import w from './window.module.css';

/**
 * The desktop account window (Part 6; docs/account-pages-design "Desktop account", D and F): one large glass window,
 * the account menu on its left (272px), white cards on the right.
 *
 * It grows out of the header's account menu (AccountButton): the glass box scales from the menu's place to its own,
 * the menu's rows slide to their places in the side menu ("My account" turns into "Overview"; "Help on WhatsApp"
 * leaves with the menu; "Log out" goes to the bottom), and the right side fades in 0.3s later. 0.6s in all, transform
 * and opacity only. Folding back is the same, reversed. Opened directly (an address, refresh, Back) it is simply there.
 * "Reduce motion": a short fade instead.
 */
export type WindowProps = {
  account: AccountSummary;
  section: SectionKey;
  preview: boolean;
  name: string;
  initials: string;
  saved: number;
  onEdit: () => void;
  onLogOut: () => void;
  leaving: boolean;
};

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const desktop = () => window.matchMedia('(min-width: 1024px)').matches;

export function AccountWindow(p: WindowProps) {
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);
  const glassRef = useRef<HTMLDivElement>(null);
  const sideBg = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLDivElement>(null);

  /** Moves the window between the menu's shape and its own. `grow`: menu to window; else window to menu. */
  const morph = (shape: Shape, grow: boolean): Promise<unknown> => {
    const win = root.current!;
    const r = win.getBoundingClientRect();
    const t: KeyframeAnimationOptions = { duration: GROW_MS, easing: GROW_EASE, fill: grow ? 'backwards' : 'forwards' };
    const pair = (from: Keyframe, to: Keyframe) => (grow ? [from, to] : [to, from]);
    const anims: Animation[] = [];
    const m = shape.box;
    const box = { transform: `translate(${m.left - r.left}px, ${m.top - r.top}px) scale(${m.width / r.width}, ${m.height / r.height})` };
    anims.push(glassRef.current!.animate(pair(box, { transform: 'none' }), t));
    win.querySelectorAll<HTMLElement>('[data-part]').forEach((el) => {
      const from = shape.parts[el.dataset.part!];
      if (!from) return;
      const to = el.getBoundingClientRect();
      anims.push(el.animate(pair({ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)` }, { transform: 'none' }), t));
    });
    // The side menu's own panel scales with the glass (it starts at the window's corner too) and fades in; its line
    // and the current item's white fill belong to the window: they come with it.
    anims.push(sideBg.current!.animate(pair({ ...box, opacity: 0 }, { transform: 'none', opacity: 1 }), t));
    win.querySelectorAll<HTMLElement>('[data-side]').forEach((el) => anims.push(el.animate(pair({ opacity: 0 }, { opacity: 1 }), t)));
    win.querySelectorAll<HTMLElement>('[data-fill]').forEach((el) => anims.push(el.animate(pair({ opacity: 0 }, { opacity: 1 }), { ...t, duration: GROW_MS / 2, delay: grow ? GROW_MS / 2 : 0 })));
    // "My account" becomes "Overview" (and back): the old word fades out, then the new one in.
    const word = (el: HTMLElement, show: boolean, delay: number) => anims.push(el.animate(show ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 1 }, { opacity: 0 }], { duration: 250, delay, fill: 'both', easing: 'ease-out' }));
    win.querySelectorAll<HTMLElement>('[data-was]').forEach((el) => word(el, !grow, grow ? 0 : 250));
    win.querySelectorAll<HTMLElement>('[data-now]').forEach((el) => word(el, grow, grow ? 250 : 0));
    // The rows that only the window has (none yet beyond these) and the right side: in after 0.3s, out at once.
    anims.push(mainRef.current!.animate(pair({ opacity: 0 }, { opacity: 1 }), grow ? { duration: 300, delay: 300, fill: 'backwards', easing: 'ease-out' } : { duration: 150, fill: 'forwards', easing: 'ease-in' }));
    return Promise.all(anims.map((a) => a.finished)).catch(() => {});
  };

  // On the page: tell the header (its colours go behind the window, its button folds it). Grow if the menu asked.
  useLayoutEffect(() => {
    if (!desktop()) return;
    setUi({ windowOpen: true });
    const shape = takeGrowFrom();
    if (shape) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      setUi({ menu: 'fading' });
      // The menu's focus moves to the same item in the window's side menu.
      root.current?.querySelector<HTMLElement>('[aria-current="page"]')?.focus({ preventScroll: true });
      if (reduced()) root.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-out' });
      else void morph(shape, true);
    }
    return () => setUi({ windowOpen: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The header's button asked to fold: shrink onto the menu (drawn invisibly where it will be), then show the menu and
  // go back to the page the window was opened from.
  useEffect(
    () =>
      onFoldShape(async (shape) => {
        if (!root.current) return;
        if (!reduced()) await morph(shape, false);
        root.current.style.visibility = 'hidden';
        setUi({ menu: 'open' });
        router.push(getUi().from ?? '/');
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const { account, section, preview, name, initials } = p;
  const go = (k: SectionKey) => sectionHref(k, preview);

  return (
    <div className={w.wrap}>
      <div ref={root} className={w.win}>
        <div ref={glassRef} className={w.glass} aria-hidden />
        <aside className={w.side}>
          <div ref={sideBg} className={w.sideBg} aria-hidden />
          <div className={w.me} data-part="who">
            <span className={w.avatar} aria-hidden>
              {initials || <User />}
            </span>
            <span className={w.meText}>
              <b>{name || 'Your account'}</b>
              <small>{account.email || (preview ? 'Preview: not a real account' : '')}</small>
              {account.email && account.emailVerified && (
                <span className={w.verified}>
                  <Check aria-hidden strokeWidth={2.6} />
                  Email verified
                </span>
              )}
            </span>
          </div>
          <nav aria-label="My account" className={w.nav}>
            <SideRow part="overview" k="n" icon={<User />} href={go('overview')} on={section === 'overview'} label={<><span data-was aria-hidden className={w.was}>My account</span><span data-now>Overview</span></>} />
            <SideRow part="wishlist" k="o" icon={<Heart />} href={go('wishlist')} on={section === 'wishlist'} label="Wishlist" note={`${p.saved} saved`} />
          </nav>
          <div className={w.bottom}>
            <hr className={w.hr} data-side />
            <button type="button" className={`${w.row} ${w.red}`} data-part="logout" onClick={p.onLogOut} aria-busy={p.leaving || undefined}>
              <span className={w.icon} aria-hidden>
                <LogOut />
              </span>
              <span className={w.label}>Log out</span>
            </button>
          </div>
        </aside>

        <div ref={mainRef} className={w.main}>
          {preview && <p className={w.previewNote}>Preview: not a real account. Nothing here is saved.</p>}
          {section === 'overview' ? <Overview {...p} /> : <WishlistSection {...p} />}
        </div>
      </div>
    </div>
  );
}

function SideRow({ part, k, icon, href, on, label, note }: { part: string; k: Tint; icon: ReactNode; href: string; on: boolean; label: ReactNode; note?: string }) {
  return (
    <Link href={href} className={w.row} data-part={part} aria-current={on ? 'page' : undefined} scroll={false}>
      {on && <i className={w.fill} data-fill aria-hidden />}
      <span className={w.icon} style={tint(k)} aria-hidden>
        {icon}
      </span>
      <span className={w.label}>{label}</span>
      {note && <small className={w.note}>{note}</small>}
    </Link>
  );
}

function Heading({ eyebrow, before, accent, line, action }: { eyebrow: string; before: string; accent?: string; line?: string; action?: ReactNode }) {
  return (
    <div className={w.top}>
      <div>
        <div className={w.eyebrow}>{eyebrow}</div>
        <h1 className={w.h}>
          {before}
          {accent && <em>{accent}</em>}
        </h1>
        {line && <p className={w.line}>{line}</p>}
      </div>
      {action}
    </div>
  );
}

/* ---------------- Overview ---------------- */

function Overview({ account, name, saved, onEdit, preview }: WindowProps) {
  const first = firstNameOf(name);
  const trip = account.nextTrip;
  const { items } = useWishlist();
  const four = sortSaved(items, 'recent').slice(0, 4);
  return (
    <>
      <Heading
        eyebrow="My account"
        before={first ? 'Hello, ' : 'Hello'}
        accent={first || undefined}
        line={trip ? `Your next trip starts in ${trip.daysAway} ${plural(trip.daysAway, 'day', 'days')}.` : undefined}
        action={
          <button type="button" className={w.pillBtn} onClick={onEdit} aria-haspopup="dialog">
            Edit details
          </button>
        }
      />

      {trip && <TripCard trip={trip} />}

      <section className={`${w.card} ${w.cardPad}`} aria-labelledby="w-saved">
        <div className={w.h3}>
          <h2 id="w-saved">
            Saved <em>trips</em>
          </h2>
          {saved > 0 && (
            <Link href={sectionHref('wishlist', preview)} className={w.more} scroll={false}>
              See all {saved}
            </Link>
          )}
        </div>
        {four.length ? (
          <ul className={w.thumbs}>
            {four.map((t) => (
              <li key={t.id}>
                <Link href={t.href} className={w.thumb}>
                  <span className={w.thumbPhoto}>
                    <Image src={t.image} alt={t.imageAlt ?? ''} fill sizes="220px" />
                  </span>
                  <b>{t.title}</b>
                  <small>from {inr(t.priceFrom)}</small>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className={w.empty}>
            No saved trips yet. Tap the heart on any trip to keep it here.{' '}
            <Link href="/" className={w.inline}>
              Find a trip
            </Link>
          </p>
        )}
      </section>

      <nav className={w.tiles} aria-label="Offers and help">
        <Tile k="o" icon={<Tag />} label="Offers for you" href="/offers" />
        <Tile k="g" icon={<Map />} label="Plan a custom trip" href="/#plan-my-trip" />
        <Tile k="g" icon={<MessageCircle />} label="Help on WhatsApp" href={WHATSAPP_HREF} external />
      </nav>
    </>
  );
}

function Tile({ k, icon, label, href, external }: { k: Tint; icon: ReactNode; label: string; href: string; external?: boolean }) {
  const inner = (
    <>
      <span className={w.icon} style={tint(k)} aria-hidden>
        {icon}
      </span>
      <span className={w.label}>{label}</span>
      <ChevronRight aria-hidden className={w.chev} />
    </>
  );
  return external ? (
    <a className={`${w.card} ${w.tile}`} href={href} target="_blank" rel="noopener noreferrer">
      {inner}
    </a>
  ) : (
    <Link className={`${w.card} ${w.tile}`} href={href}>
      {inner}
    </Link>
  );
}

/** The next trip, only with an upcoming booking from the server; each line only when the server sends it (P3). */
function TripCard({ trip }: { trip: NextTrip }) {
  const meta = [trip.dates, trip.travellers, trip.bookingRef && `Booking ${trip.bookingRef}`].filter(Boolean).join(' · ');
  return (
    <section className={`${w.card} ${w.trip}`} aria-label="Next trip">
      <div className={w.tripPhoto}>
        {trip.photo && <Image src={trip.photo.src} alt={trip.photo.alt} fill sizes="270px" />}
        <span className={w.days}>
          In {trip.daysAway} {plural(trip.daysAway, 'day', 'days')}
        </span>
      </div>
      <div className={w.tripBody}>
        <div className={w.tripLabel}>
          <span>Next trip</span>
          {trip.status && (
            <span className={w.status} data-tone={trip.status.tone}>
              {trip.status.label}
            </span>
          )}
        </div>
        <h2 className={w.tripName}>{trip.title}</h2>
        <p className={w.tripMeta}>{meta}</p>
        {trip.steps && trip.steps.length > 0 && (
          <ol className={w.steps}>
            {trip.steps.map((st) => (
              <li key={st.label} data-done={st.done || undefined}>
                {st.label}
              </li>
            ))}
          </ol>
        )}
        {trip.money && (
          <>
            <div className={w.bar} role="img" aria-label={`Paid ${trip.money.paid} of ${trip.money.total}`}>
              <i style={{ transform: `scaleX(${Math.min(1, Math.max(0, trip.money.paidShare))})` }} />
            </div>
            <div className={w.paid}>
              <span>
                Paid <b>{trip.money.paid}</b> of {trip.money.total}
              </span>
              <span>
                Balance <b>{trip.money.balance}</b> · pay by {trip.money.balanceBy}
              </span>
            </div>
          </>
        )}
        <div className={w.buttons}>
          {trip.money && (
            <a className={w.amber} href={trip.money.payHref}>
              Pay balance {trip.money.balance}
            </a>
          )}
          <Link className={w.light} href={trip.href}>
            Open trip
          </Link>
          {trip.invoiceHref && (
            <a className={w.light} href={trip.invoiceHref}>
              Invoice
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Wishlist ---------------- */

function WishlistSection({ saved }: WindowProps) {
  const { items, remove } = useWishlist();
  const list = sortSaved(items, 'recent');
  return (
    <>
      <Heading
        eyebrow="My account"
        before="Your "
        accent="wishlist"
        line={saved ? `${saved} ${plural(saved, 'saved trip', 'saved trips')}` : undefined}
        action={
          list.length > 0 ? (
            <Link href="/wishlist" className={w.pillBtn}>
              Compare and share
            </Link>
          ) : undefined
        }
      />
      {list.length ? (
        <ul className={w.wishGrid}>
          {list.map((t) => (
            <WishCard key={t.id} t={t} onRemove={() => remove(t.id)} />
          ))}
        </ul>
      ) : (
        <div className={`${w.card} ${w.cardPad}`}>
          <p className={w.empty}>
            No saved trips yet. Tap the heart on any trip to keep it here.{' '}
            <Link href="/" className={w.inline}>
              Find a trip
            </Link>
          </p>
        </div>
      )}
    </>
  );
}

function WishCard({ t, onRemove }: { t: WishItem; onRemove: () => void }) {
  return (
    <li className={`${w.card} ${w.wish}`}>
      <span className={w.wishPhoto}>
        <Image src={t.image} alt={t.imageAlt ?? ''} fill sizes="(min-width: 1280px) 300px, 30vw" />
      </span>
      <button type="button" className={w.remove} onClick={onRemove} aria-label={`Remove ${t.title} from the wishlist`}>
        <X aria-hidden />
      </button>
      <div className={w.wishBody}>
        <small className={w.wishWhere}>
          {t.country} · {t.nights} {plural(t.nights, 'night', 'nights')}
        </small>
        <b className={w.wishName}>{t.title}</b>
        {t.cities.length > 0 && <small className={w.wishCities}>{t.cities.join(' · ')}</small>}
        <div className={w.wishFoot}>
          <span>
            from <b>{inr(t.priceFrom)}</b>
          </span>
          <Link href={t.href} className={w.light}>
            View trip
          </Link>
        </div>
      </div>
    </li>
  );
}
