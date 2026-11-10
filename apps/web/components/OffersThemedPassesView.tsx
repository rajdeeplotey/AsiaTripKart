'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, ChevronLeft, ChevronRight, Volume2, VolumeX } from 'lucide-react';
import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import { MAX_OFFERS_PER_TAB, OFFER_TABS, type BankRef, type Offer, type OfferTab } from '@/data/offers';
import { formatOfferDate } from '@/lib/offer-terms';
import { useDetentFeedback } from '@/hooks/useDetentFeedback';
import { OfferDetails } from './OfferDetails';
import './offers-themed-passes.css';

const DAY = 86_400_000;
const SOON_DAYS = 7;
const COPIED_MS = 1500;
// Slider fades (see measure() in the component): one-row layout up to 1000px, as in the CSS.
const NARROW_MQ = '(max-width: 1000px)';
const EDGE_TOLERANCE = 4; // px a card may stick out of the content container and still be crisp
const IN_VIEW_RATIO = 0.6; // share of a card on screen (one-row layout) for it to count as the card in view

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
  // The featured (Best deal) offer always comes first, so it sits top-left in the slider.
  const list = useMemo(
    () => offers.filter((o) => o.tab === tab).sort((a, b) => Number(!!b.featured) - Number(!!a.featured)).slice(0, MAX_OFFERS_PER_TAB),
    [offers, tab],
  );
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
    // A faded card (outside the content area) only scrolls into it; a click once it is crisp opens the offer.
    if (out.has(o.id)) {
      const card = e.currentTarget.closest('article');
      if (card) revealCard(card);
      return;
    }
    opener.current = e.currentTarget;
    setDetail(o);
  };

  // ── Slider: two rows on desktop, one row up to 1000px. Moved by hand only: swipe, trackpad, shift + wheel, keys, arrows. ──
  const [reducedMotion, setReducedMotion] = useState(false);
  useEffect(() => {
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(rm.matches);
    sync();
    rm.addEventListener('change', sync);
    return () => rm.removeEventListener('change', sync);
  }, []);

  const track = useRef<HTMLDivElement>(null);
  // The slider box is the content container's width; on desktop the track bleeds past it to the screen's right edge.
  const box = useRef<HTMLDivElement>(null);
  // 1–2 offers: one row, no arrows, no fades.
  const single = list.length <= 2;
  const [edges, setEdges] = useState({ start: true, end: true });
  // Cards shown faded: on desktop those not fully inside the content container (4px tolerance); up to 1000px, every
  // card except the one in view (at least 60% on screen, or its centre on screen).
  const [out, setOut] = useState<Set<string>>(() => new Set());

  const measure = useCallback(() => {
    const el = track.current, area = box.current;
    if (!el || !area) return;
    const max = el.scrollWidth - el.clientWidth;
    setEdges((prev) => {
      const next = { start: el.scrollLeft <= 2, end: el.scrollLeft >= max - 2 };
      return prev.start === next.start && prev.end === next.end ? prev : next;
    });
    const next = new Set<string>();
    if (!single) {
      const narrow = window.matchMedia(NARROW_MQ).matches;
      const c = area.getBoundingClientRect();
      const vw = document.documentElement.clientWidth;
      el.querySelectorAll<HTMLElement>('[data-offer]').forEach((card) => {
        const r = card.getBoundingClientRect();
        const crisp = narrow
          ? (Math.min(r.right, vw) - Math.max(r.left, 0)) / r.width >= IN_VIEW_RATIO || ((r.left + r.right) / 2 >= 0 && (r.left + r.right) / 2 <= vw)
          : r.left >= c.left - EDGE_TOLERANCE && r.right <= c.right + EDGE_TOLERANCE;
        if (!crisp && card.dataset.offer) next.add(card.dataset.offer);
      });
    }
    setOut((prev) => (prev.size === next.size && [...next].every((id) => prev.has(id)) ? prev : next));
  }, [single]);

  // Detent feedback: one tick each time a different column reaches the snap point (scrollLeft / column step, as the
  // first column sits there at scrollLeft 0), so a fast swipe past 3 columns gives 3 ticks. Only scrolling ticks;
  // resizes and the reset on a tab change just note the current column.
  const { tick, muted, setMuted } = useDetentFeedback();
  const detentCol = useRef(0);
  const scrolled = useRef(false);
  const detent = useRef<(silent: boolean) => void>(() => {});
  detent.current = (silent) => {
    const el = track.current, step = columnStep();
    if (!el || !step) return;
    const col = Math.round(el.scrollLeft / step);
    if (!silent && col !== detentCol.current) tick(Math.abs(col - detentCol.current));
    detentCol.current = col;
  };

  // At most one measurement per frame (scroll, resize, tab change).
  const frame = useRef(0);
  const schedule = useCallback(() => {
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      measure();
      detent.current(!scrolled.current);
      scrolled.current = false;
    });
  }, [measure]);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  const onRailScroll = () => {
    scrolled.current = true;
    schedule();
  };

  // A new tab starts at the beginning (instantly, not with the rail's smooth scrolling, so it gives no ticks); edges
  // and fades are worked out again for its cards.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    el.scrollTo({ left: 0, behavior: 'instant' });
    detentCol.current = 0;
    measure();
    const ro = new ResizeObserver(schedule);
    ro.observe(el);
    if (box.current) ro.observe(box.current);
    window.addEventListener('resize', schedule);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', schedule);
    };
  }, [list, measure, schedule]);

  /** One column: a card's width plus the column gap. */
  const columnStep = () => {
    const el = track.current;
    const card = el?.querySelector<HTMLElement>('[data-offer]');
    if (!el || !card) return 0;
    return card.offsetWidth + (parseFloat(getComputedStyle(el).columnGap) || 0);
  };
  const behavior = (): ScrollBehavior => (reducedMotion ? 'auto' : 'smooth');
  const scrollColumns = (dir: 1 | -1) => track.current?.scrollBy({ left: dir * columnStep(), behavior: behavior() });
  // Scroll a faded card (on either side) into the content container: up to 1000px it is centred in it (as the snap does);
  // on desktop it moves just far enough to fit inside, which is also a column position (2 columns fill the container).
  const revealCard = (card: HTMLElement) => {
    const el = track.current, area = box.current;
    if (!el || !area) return;
    const r = card.getBoundingClientRect(), c = area.getBoundingClientRect();
    const by = window.matchMedia(NARROW_MQ).matches ? (r.left + r.right) / 2 - (c.left + c.right) / 2
      : r.right > c.right ? r.right - c.right : r.left < c.left ? r.left - c.left : 0;
    if (by) el.scrollBy({ left: by, behavior: behavior() });
  };
  const onTrackKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return; // keys on a card, Copy or T&Cs keep their own behaviour
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    scrollColumns(dir);
  };

  // Mouse drag: grab the slider with the cursor and swipe it, in one or two rows. Touch keeps the browser's own swipe.
  // While dragging, snap and smooth scrolling are switched off inline (React doesn't manage the rail's style); on release
  // it settles on a column, going on to the next one in the drag direction once it is dragged past 20% of a column.
  const drag = useRef<{ x: number; left: number; id: number; moved: boolean } | null>(null);
  const dragged = useRef(false);
  const DRAG_START_PX = 6;
  const onRailPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragged.current = false;
    const el = track.current;
    if (e.pointerType !== 'mouse' || e.button !== 0 || !el || el.scrollWidth <= el.clientWidth) return;
    drag.current = { x: e.clientX, left: el.scrollLeft, id: e.pointerId, moved: false };
  };
  const onRailPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current, el = track.current;
    if (!d || !el) return;
    const dx = e.clientX - d.x;
    if (!d.moved) {
      if (Math.abs(dx) < DRAG_START_PX) return;
      d.moved = true;
      el.setPointerCapture(d.id);
      Object.assign(el.style, { scrollSnapType: 'none', scrollBehavior: 'auto', cursor: 'grabbing', userSelect: 'none' });
      window.getSelection()?.removeAllRanges();
    }
    el.scrollLeft = d.left - dx;
  };
  const onRailPointerEnd = () => {
    const d = drag.current, el = track.current;
    drag.current = null;
    if (!d?.moved || !el) return;
    dragged.current = true; // the click that follows this release must not open or copy anything
    if (el.hasPointerCapture(d.id)) el.releasePointerCapture(d.id);
    const step = columnStep() || el.clientWidth;
    const pos = el.scrollLeft / step;
    const col = el.scrollLeft > d.left ? Math.ceil(pos - 0.2) : Math.floor(pos + 0.2);
    const left = Math.min(el.scrollWidth - el.clientWidth, Math.max(0, col * step));
    Object.assign(el.style, { scrollSnapType: '', cursor: '', userSelect: '' });
    el.scrollTo({ left, behavior: behavior() });
    el.style.scrollBehavior = '';
  };
  const onRailClickCapture = (e: MouseEvent<HTMLDivElement>) => {
    if (!dragged.current) return;
    dragged.current = false;
    e.preventDefault();
    e.stopPropagation();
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
      <article key={o.id} data-offer={o.id} className={`otp-pass otp--${o.theme}${o.featured ? ' is-featured' : ''}${out.has(o.id) ? ' is-out' : ''}`}>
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
    <article key={o.id} data-offer={o.id} className={`otp-card${out.has(o.id) ? ' is-out' : ''}`}>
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
        <div className="otp-head">
          <div className="max-w-2xl">
            <h2 id={`${baseId}-title`} className="otp-title">{title}</h2>
            {subtitle && <p className="otp-sub">{subtitle}</p>}
          </div>
          <div className="otp-tools">
            {tabList}
            <button
              type="button"
              className="otp-mute"
              aria-label={muted ? 'Unmute slider sounds' : 'Mute slider sounds'}
              title={muted ? 'Unmute slider sounds' : 'Mute slider sounds'}
              onClick={() => setMuted(!muted)}
            >
              {muted ? <VolumeX aria-hidden size={17} strokeWidth={2} /> : <Volume2 aria-hidden size={17} strokeWidth={2} />}
            </button>
          </div>
        </div>
        <div id={`${baseId}-panel`} role="tabpanel" aria-labelledby={`${baseId}-tab-${tab}`} ref={box} className="otp-slider">
          <div
            ref={track}
            role="region"
            aria-label="Offers"
            tabIndex={0}
            className={`otp-rail${single ? ' is-single' : ''}${!edges.start || !edges.end ? ' can-drag' : ''}`}
            onScroll={onRailScroll}
            onKeyDown={onTrackKey}
            onPointerDown={onRailPointerDown}
            onPointerMove={onRailPointerMove}
            onPointerUp={onRailPointerEnd}
            onPointerCancel={onRailPointerEnd}
            onClickCapture={onRailClickCapture}
            onDragStart={(e) => e.preventDefault()}
          >
            {list.map((o) => (o.theme === 'bank' ? bankCard(o) : pass(o)))}
          </div>
          {!single && (
            <>
              <button type="button" className="otp-arrow otp-arrow--prev" aria-label="Previous offers" hidden={edges.start} onClick={() => scrollColumns(-1)}>
                <ChevronLeft aria-hidden size={22} strokeWidth={2.25} />
              </button>
              <button type="button" className="otp-arrow otp-arrow--next" aria-label="Next offers" hidden={edges.end} onClick={() => scrollColumns(1)}>
                <ChevronRight aria-hidden size={22} strokeWidth={2.25} />
              </button>
            </>
          )}
        </div>

        {viewAllHref && (
          <div className="otp-all-row">
            <Link
              href={viewAllHref}
              className="inline-flex items-center justify-center gap-2 rounded-pill bg-primary-800 px-7 py-3.5 text-[14.5px] font-semibold text-white shadow-card transition-colors duration-200 hover:bg-primary"
            >
              View All <ArrowUpRight aria-hidden className="h-4 w-4" />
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
