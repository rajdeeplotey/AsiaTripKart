'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Check, Copy } from 'lucide-react';
import { useCallback, useEffect, useId, useMemo, useRef, useState, type MouseEvent } from 'react';
import { MAX_OFFERS_PER_TAB, OFFER_TABS, type BankRef, type Offer, type OfferTab } from '@/data/offers';
import { formatOfferDate } from '@/lib/offer-terms';
import { OfferDetails } from './OfferDetails';
import './offers-themed-passes.css';

const DAY = 86_400_000;
const SOON_DAYS = 7;
const COPIED_MS = 1500;
// Phones: compact coupons, three per page, in a swipeable pager that also advances on its own.
const PHONE_MQ = '(max-width: 620px)';
const PER_PAGE = 3;
const ADVANCE_MS = 5000; // the progress line's animation length; the page turns when it ends
const RESUME_MS = 1500;
// A swipe counts as "next/previous page" once it is mostly sideways and either this long, or this long and quick.
const SWIPE_PX = 40;
const FLICK_PX = 20;
const FLICK_MS = 250;

/** Symbol in the round badge on each coupon's photo: the offer's own, else "6+" for a group size, else the theme's. */
const SYMBOL: Record<Offer['theme'], string> = { early: '₹', kids: '★', visa: '✓', honey: '♥', group: '%', bank: '' };
const symbolFor = (o: Offer) => o.symbol ?? (o.minGroup ? `${o.minGroup}+` : SYMBOL[o.theme]);

/** Whole days left (0 = ends today), counting to the end of the offer's last day in the visitor's time zone. */
const daysLeft = (ends: string, now: number) => {
  const [y, m, d] = ends.split('-').map(Number);
  if (!y || !m || !d) return Infinity;
  const diff = new Date(y, m - 1, d, 23, 59, 59).getTime() - now;
  return diff < 0 ? -1 : Math.floor(diff / DAY);
};

const endsLabel = (days: number) => (days === 0 ? 'Ends today' : `Ends in ${days} ${days === 1 ? 'day' : 'days'}`);

const offerName = (o: Offer) => o.kicker ?? o.bank?.name ?? o.figure;

type Props = {
  offers: Offer[];
  title: string;
  subtitle?: string;
  viewAllHref?: string;
  /** Image and logo paths that exist in public/ (checked on the server). */
  available: string[];
  fontClass: string;
};

export function OffersThemedPassesView({ offers, title, subtitle, viewAllHref, available, fontClass }: Props) {
  const tabs = useMemo(() => OFFER_TABS.filter((t) => offers.some((o) => o.tab === t.id)), [offers]);
  const [tab, setTab] = useState<OfferTab | undefined>(tabs[0]?.id);
  const list = useMemo(() => offers.filter((o) => o.tab === tab).slice(0, MAX_OFFERS_PER_TAB), [offers, tab]);
  const has = useMemo(() => new Set(available), [available]);
  const baseId = useId();

  // Read after mount: the server can't know the visitor's clock, and the countdown must not be baked into the HTML.
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = window.setInterval(() => setNow(Date.now()), 60 * 60 * 1000);
    return () => window.clearInterval(t);
  }, []);

  const [copied, setCopied] = useState<string | null>(null);
  const copiedTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(copiedTimer.current), []);

  // Offer details popup: opened by tapping a card; focus returns to that card on close.
  const [detail, setDetail] = useState<Offer | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const openDetails = (o: Offer) => (e: MouseEvent<HTMLElement>) => {
    opener.current = e.currentTarget;
    setDetail(o);
  };

  // ── Phone pager ──
  const [phone, setPhone] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [pageHidden, setPageHidden] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(PHONE_MQ);
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setPhone(mq.matches);
      setReducedMotion(rm.matches);
    };
    const onVisibility = () => setPageHidden(document.hidden);
    sync();
    onVisibility();
    mq.addEventListener('change', sync);
    rm.addEventListener('change', sync);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      mq.removeEventListener('change', sync);
      rm.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const pages = useMemo(() => {
    const out: Offer[][] = [];
    for (let i = 0; i < list.length; i += PER_PAGE) out.push(list.slice(i, i + PER_PAGE));
    return out;
  }, [list]);
  const track = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);

  // A new tab or crossing the breakpoint rebuilds the pager on its first page.
  useEffect(() => {
    setPage(0);
    if (track.current) track.current.scrollLeft = 0;
  }, [tab, phone]);

  /** Distance between two pages (page width + gap). */
  const pageStep = () => {
    const el = track.current;
    const a = el?.children[0] as HTMLElement | undefined;
    const b = el?.children[1] as HTMLElement | undefined;
    return el && a && b ? b.offsetLeft - a.offsetLeft : el?.clientWidth ?? 1;
  };
  // Native scrolling moves the pages; this only reads which page is showing, so counter and dots update as soon as it changes.
  const onTrackScroll = () => {
    const el = track.current;
    if (!el) return;
    const p = Math.min(pages.length - 1, Math.max(0, Math.round(el.scrollLeft / pageStep())));
    setPage((prev) => (prev === p ? prev : p));
  };
  const goToPage = (p: number) => {
    track.current?.scrollTo({ left: p * pageStep(), behavior: reducedMotion ? 'auto' : 'smooth' });
    setPage(p);
  };

  // Auto-advance: paused while a finger or focus is on the track, then a fresh 5s countdown 1.5s after release.
  // Android cancels the pointer as soon as a swipe starts, so a live touch is tracked separately and keeps it paused.
  const [held, setHeld] = useState(false);
  const [cycle, setCycle] = useState(0);
  const touching = useRef(false);
  const touchStart = useRef<{ x: number; y: number; t: number; page: number } | null>(null);
  const resumeTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(resumeTimer.current), []);
  const hold = () => {
    window.clearTimeout(resumeTimer.current);
    setHeld(true);
  };
  const resumeSoon = () => {
    if (touching.current) return;
    window.clearTimeout(resumeTimer.current);
    resumeTimer.current = window.setTimeout(() => {
      setHeld(false);
      setCycle((c) => c + 1);
    }, RESUME_MS);
  };
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = track.current;
    if (!phone || !el) return;
    const io = new IntersectionObserver(([e]) => setInView(!!e?.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, [phone, pages.length]);
  const advancing = phone && pages.length > 1 && inView && !reducedMotion && !pageHidden && !held && !detail;
  const trackEvents = {
    onScroll: onTrackScroll,
    onTouchStart: (e: React.TouchEvent) => {
      touching.current = true;
      const t = e.touches[0];
      touchStart.current = t ? { x: t.clientX, y: t.clientY, t: performance.now(), page } : null;
      hold();
    },
    // The finger drags the native scroll; on release, a sideways swipe or quick flick always lands on the next or
    // previous page, even if it was too short for momentum to carry it past half-way (snap would pull it back).
    onTouchEnd: (e: React.TouchEvent) => {
      touching.current = false;
      const from = touchStart.current, t = e.changedTouches[0];
      touchStart.current = null;
      if (from && t) {
        const dx = t.clientX - from.x, dy = t.clientY - from.y, dt = performance.now() - from.t;
        const sideways = Math.abs(dx) > Math.abs(dy) * 1.2;
        if (sideways && (Math.abs(dx) >= SWIPE_PX || (Math.abs(dx) >= FLICK_PX && dt <= FLICK_MS))) {
          const target = Math.min(pages.length - 1, Math.max(0, from.page + (dx < 0 ? 1 : -1)));
          if (target !== from.page) goToPage(target);
        }
      }
      resumeSoon();
    },
    onTouchCancel: () => {
      touching.current = false;
      resumeSoon();
    },
    onPointerDown: hold,
    onPointerUp: resumeSoon,
    onPointerCancel: resumeSoon,
    // keyboard focus pauses it; focus put back on a card after the popup closes (from a tap) does not
    onFocus: (e: React.FocusEvent) => {
      if ((e.target as HTMLElement).matches(':focus-visible')) hold();
    },
    onBlur: (e: React.FocusEvent) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) resumeSoon();
    },
  };

  // Copy and T&Cs sit above the card's link, so they must never open the offer.
  const own = (fn: () => void) => (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    fn();
  };

  const copy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const field = document.createElement('textarea');
      field.value = code;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.appendChild(field);
      field.select();
      document.execCommand('copy');
      field.remove();
    }
    setCopied(code);
    window.clearTimeout(copiedTimer.current);
    copiedTimer.current = window.setTimeout(() => setCopied(null), COPIED_MS);
  };

  const closeDetails = useCallback(() => {
    setDetail(null);
    setCycle((c) => c + 1);
    requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }));
  }, []);

  const selectTab = (id: OfferTab) => setTab(id);

  const onTabKey = (e: React.KeyboardEvent, index: number) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = tabs[(index + step + tabs.length) % tabs.length];
    if (!next) return;
    selectTab(next.id);
    document.getElementById(`${baseId}-tab-${next.id}`)?.focus();
  };

  if (!list.length || !tab) return null;

  const soonDays = (o: Offer) => {
    const days = now === null ? Infinity : daysLeft(o.validTill, now);
    return days >= 0 && days <= SOON_DAYS ? days : null;
  };

  const bigValue = (o: Offer) => {
    const [first, ...rest] = o.figure.split(' ');
    return o.theme === 'early' && o.figure.startsWith('₹') ? <><span>₹</span>{o.figure.slice(1)}</>
      : o.theme === 'kids' && rest.length ? <>{first}<span>{rest.join(' ')}</span></>
      : o.figure;
  };

  const fine = (o: Offer) => (
    <p className="otp-fine">
      {o.fine} · Valid till {formatOfferDate(o.validTill)} · T&amp;Cs apply
    </p>
  );

  // An invisible button stretched over the whole card; Copy sits above it and stops the click.
  const cardLink = (o: Offer) => (
    <button
      type="button"
      className="otp-link"
      aria-haspopup="dialog"
      aria-label={`${o.featured ? 'Best deal. ' : ''}${offerName(o)}, ${o.figure}: offer details`}
      onClick={openDetails(o)}
    />
  );

  // Plain <img>: logos are small vector or pre-sized files, and width/height (the file's own size) keep the ratio while loading.
  const bankMark = (b: BankRef, className: string) =>
    has.has(b.logo.src) ? (
      <span className={`${className} has-logo`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={b.logo.src} alt={b.name} width={b.logo.width} height={b.logo.height} decoding="async" className="otp-bank-logo" />
      </span>
    ) : (
      <span className={className}>{b.name}</span>
    );

  // ── Desktop and tablet: themed passes ──
  const pass = (o: Offer) => {
    const days = soonDays(o);
    return (
      <article key={o.id} className={`otp-pass otp--${o.theme}${o.featured ? ' is-featured' : ''}`}>
        {cardLink(o)}
        {o.featured && <span className="otp-ribbon" aria-hidden>Best deal</span>}
        <div className="otp-photo">
          {o.image && has.has(o.image) ? (
            <Image src={o.image} alt={o.imageAlt ?? ''} fill sizes="420px" style={{ objectPosition: o.imageFocus ?? 'center' }} />
          ) : (
            <div className="otp-ph" aria-hidden />
          )}
          {days !== null && <span className="otp-timer">{endsLabel(days)}</span>}
        </div>
        <div className="otp-main">
          {o.kicker && <p className="otp-kick">{o.kicker}</p>}
          <p className="otp-pre">{o.pre}</p>
          <p className="otp-big">{bigValue(o)}</p>
          {o.script ? <p className="otp-script">{o.script}</p> : o.cardLine && <p className="otp-headline">{o.cardLine}</p>}
          {o.minGroup ? (
            <span className="otp-people" aria-hidden>{Array.from({ length: o.minGroup }, (_, k) => <i key={k} />)}</span>
          ) : (
            <p className="otp-desc">{o.title}</p>
          )}
          {fine(o)}
          {o.stamp && <span className="otp-stamp" aria-hidden>{o.stamp}</span>}
        </div>
        <div className="otp-stub">
          {o.code ? (
            <>
              <small>Use code</small>
              <span className="otp-code">{o.code}</span>
              <button type="button" className="otp-copy" onClick={own(() => copy(o.code!))} aria-label={`Copy code ${o.code}`}>
                {copied === o.code ? 'Copied' : 'Copy'}
              </button>
            </>
          ) : (
            <>
              <small>No code needed</small>
              <span className="otp-auto">Applied at checkout</span>
            </>
          )}
        </div>
      </article>
    );
  };

  const bankCard = (o: Offer) => (
    <article key={o.id} className="otp-card">
      {cardLink(o)}
      <div className="otp-card__main">
        <div className="otp-card__top">
          {o.bank && bankMark(o.bank, 'otp-card__logo')}
          <span className="otp-card__chip" aria-hidden />
        </div>
        <p className="otp-pre">{o.pre}</p>
        <p className="otp-card__big">{o.figure}</p>
        <p className="otp-card__title">{o.cardLine ?? o.title}</p>
        {fine(o)}
        <span className="otp-card__num" aria-hidden>•••• •••• •••• 2026</span>
      </div>
      <div className="otp-card__side">
        {o.perk && <span className="otp-card__perk">{o.perk}</span>}
        {!!o.partners?.length && (
          <>
            <small>Also on</small>
            <span className="otp-card__banks">{o.partners.map((b) => <span key={b.name}>{bankMark(b, 'otp-card__bank')}</span>)}</span>
          </>
        )}
        <span className="otp-card__auto">Applied at payment</span>
      </div>
    </article>
  );

  // ── Phones: compact coupon ──
  const coupon = (o: Offer) => {
    const days = soonDays(o);
    const bank = o.theme === 'bank';
    return (
      <article key={o.id} className={`otp-coupon otp--${o.theme}${bank ? ' otp-coupon--bank' : ''}`}>
        {cardLink(o)}
        <div className="otp-coupon__main">
          <p className="otp-coupon__pre">
            {o.pre}
            {days !== null && <span className="otp-timer otp-timer--inline">{endsLabel(days)}</span>}
          </p>
          <p className={bank ? 'otp-coupon__big otp-card__big' : 'otp-coupon__big otp-big'}>{bigValue(o)}</p>
          {o.script ? <p className="otp-script otp-coupon__script">{o.script}</p> : <p className="otp-coupon__title">{o.cardLine ?? o.title}</p>}
          {o.code ? (
            <button type="button" className="otp-coupon__code" onClick={own(() => copy(o.code!))} aria-label={`Copy code ${o.code}`}>
              <span>{o.code}</span>
              {copied === o.code ? <Check aria-hidden size={13} strokeWidth={2.5} /> : <Copy aria-hidden size={13} strokeWidth={2.2} />}
            </button>
          ) : (
            <span className="otp-coupon__auto">✓ {bank ? 'Applied at payment' : 'No code needed'}</span>
          )}
        </div>
        <div className="otp-coupon__side">
          {bank ? (
            <>
              <span className="otp-card__chip" aria-hidden />
              {o.bank && bankMark(o.bank, 'otp-coupon__logo')}
            </>
          ) : (
            <>
              {o.image && has.has(o.image) ? (
                <Image src={o.image} alt={o.imageAlt ?? ''} fill sizes="140px" style={{ objectPosition: o.imageFocus ?? 'center' }} />
              ) : (
                <div className="otp-ph" aria-hidden />
              )}
              <span className="otp-coupon__symbol" aria-hidden>{symbolFor(o)}</span>
            </>
          )}
        </div>
      </article>
    );
  };

  const first = page * PER_PAGE + 1;
  const last = Math.min(list.length, first + PER_PAGE - 1);

  const tabList = tabs.length > 1 && (
    <div className="otp-tabs" role="tablist" aria-label="Offer type">
      {tabs.map((t, i) => (
        <button
          key={t.id}
          id={`${baseId}-tab-${t.id}`}
          type="button"
          role="tab"
          aria-selected={t.id === tab}
          aria-controls={`${baseId}-panel`}
          tabIndex={t.id === tab ? 0 : -1}
          className="otp-tab"
          onClick={() => selectTab(t.id)}
          onKeyDown={(e) => onTabKey(e, i)}
        >
          {t.label}
        </button>
      ))}
    </div>
  );

  return (
    <section className={`otp section ${fontClass}`} aria-labelledby={`${baseId}-title`}>
      <div className="container-av">
        {phone ? (
          <>
            <div className="otp-phead">
              <div>
                <h2 id={`${baseId}-title`} className="otp-title">{title}</h2>
                <p className="otp-hint">Tap a code to copy it.</p>
              </div>
              <span className="otp-count">{first === last ? first : `${first}–${last}`} of {list.length}</span>
            </div>
            {tabList}
            <div ref={track} id={`${baseId}-panel`} role="tabpanel" aria-labelledby={`${baseId}-tab-${tab}`} className="otp-track" {...trackEvents}>
              {pages.map((group, p) => (
                <div key={p} className="otp-page" role="group" aria-label={`Offers ${p * PER_PAGE + 1} to ${p * PER_PAGE + group.length}`}>
                  {group.map(coupon)}
                </div>
              ))}
            </div>
            {pages.length > 1 && (
              <>
                <div className="otp-progress" aria-hidden>
                  {advancing && <span key={`${page}-${cycle}`} className="otp-progress__fill" style={{ animationDuration: `${ADVANCE_MS}ms` }} onAnimationEnd={() => goToPage((page + 1) % pages.length)} />}
                </div>
                <div className="otp-pdots">
                  {pages.map((_, p) => (
                    <button key={p} type="button" className={`otp-pdot${p === page ? ' is-on' : ''}`} aria-label={`Show offers page ${p + 1} of ${pages.length}`} aria-current={p === page || undefined} onClick={() => goToPage(p)}>
                      <span />
                    </button>
                  ))}
                </div>
              </>
            )}
          </>
        ) : (
          <>
            <div className="otp-head">
              <div className="max-w-2xl">
                <h2 id={`${baseId}-title`} className="otp-title">{title}</h2>
                {subtitle && <p className="otp-sub">{subtitle}</p>}
              </div>
              {tabList}
            </div>
            <div id={`${baseId}-panel`} role="tabpanel" aria-labelledby={`${baseId}-tab-${tab}`} className="otp-grid">
              {list.map((o) => (o.theme === 'bank' ? bankCard(o) : pass(o)))}
            </div>
          </>
        )}

        {viewAllHref && (
          <div className="otp-all-row">
            <Link href={viewAllHref} className="otp-all">
              View all offers <span aria-hidden>→</span>
            </Link>
          </div>
        )}
      </div>

      <p className={`otp-toast${copied ? ' is-on' : ''}`} role="status" aria-live="polite">
        {copied ? 'Code copied' : ''}
      </p>

      <OfferDetails
        offer={detail}
        titleId={`${baseId}-details`}
        big={detail ? bigValue(detail) : null}
        endsLabel={detail && soonDays(detail) !== null ? endsLabel(soonDays(detail)!) : null}
        hasImage={!!detail?.image && has.has(detail.image)}
        onCopy={copy}
        onClose={closeDetails}
      />
    </section>
  );
}
