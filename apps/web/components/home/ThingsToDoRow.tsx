'use client';

import Image from 'next/image';
import Link from 'next/link';
import { BadgeCheck, ChevronLeft, ChevronRight, Clock, X, Zap } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Rating } from '@/components/ui/Primitives';
import s from './things-to-do.module.css';

export type ActivityPhoto = { src: string; alt: string };

/** One activity card, prepared on the server from lib/content (only fields the data has). */
export type ActivityItem = {
  title: string;
  city: string;
  duration: string;
  rating: number;
  reviews: number;
  priceLabel: string;
  instant: boolean;
  freeCancel: boolean;
  /** The first photo is the main one; any further photos become the panel's thumbnails. */
  photos: ActivityPhoto[];
  description?: string;
  href: string;
};

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';
const SLIDE_MS = 450;

function reducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function Badges({ item }: { item: ActivityItem }) {
  if (!item.instant && !item.freeCancel) return null;
  return (
    <div className="mt-3 flex flex-wrap gap-1.5">
      {item.instant && <span className="inline-flex items-center gap-1 rounded-pill bg-primary-50 px-2 py-0.5 text-micro font-semibold text-primary"><Zap aria-hidden className="h-3 w-3" /> Instant confirmation</span>}
      {item.freeCancel && <span className="inline-flex items-center gap-1 rounded-pill bg-success-bg px-2 py-0.5 text-micro font-semibold text-success-text"><BadgeCheck aria-hidden className="h-3 w-3" /> Free cancellation</span>}
    </div>
  );
}

/**
 * 7 · Things to do: the card row and its slide-in detail panel.
 * Each card is a link to the activity's page (so it works without JavaScript); with JavaScript a click, Enter or Space
 * opens the panel instead, and the panel carries the same link.
 */
export function ThingsToDoRow({ label, items }: { label: string; items: ActivityItem[] }) {
  const rail = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });
  const [active, setActive] = useState<number | null>(null);
  const [shown, setShown] = useState(false);
  const opener = useRef<HTMLElement | null>(null);

  const updateEdges = useCallback(() => {
    const el = rail.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
  }, []);

  useEffect(() => {
    updateEdges();
    window.addEventListener('resize', updateEdges);
    return () => window.removeEventListener('resize', updateEdges);
  }, [updateEdges]);

  const scrollRail = (dir: 1 | -1) => rail.current?.scrollBy({ left: dir * rail.current.clientWidth * 0.8, behavior: 'smooth' });

  const open = (i: number, el: HTMLElement) => {
    if (active !== null) return;
    opener.current = el;
    setActive(i);
  };

  // Unmount the panel and hand focus back to the card that opened it.
  const finishClose = useCallback(() => {
    setActive(null);
    const el = opener.current;
    opener.current = null;
    el?.focus();
  }, []);

  const close = useCallback(() => {
    setShown(false);
    if (reducedMotion()) finishClose();
  }, [finishClose]);

  // Slide in on the frame after mounting, so the closed position is painted first.
  useEffect(() => {
    if (active === null) return;
    if (reducedMotion()) {
      setShown(true);
      return;
    }
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setShown(true));
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [active]);

  // Closing: unmount once the slide-out ends (with a fallback in case transitionend never fires).
  useEffect(() => {
    if (active === null || shown || reducedMotion()) return;
    const t = window.setTimeout(finishClose, SLIDE_MS + 120);
    return () => window.clearTimeout(t);
  }, [active, shown, finishClose]);

  // While open: Esc closes, and the page behind cannot scroll (without a jump when the scrollbar goes).
  const isOpen = active !== null;
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
      }
    };
    document.addEventListener('keydown', onKey);
    const body = document.body;
    const gap = window.innerWidth - document.documentElement.clientWidth;
    const prev = { overflow: body.style.overflow, paddingRight: body.style.paddingRight };
    body.style.overflow = 'hidden';
    if (gap > 0) body.style.paddingRight = `${parseFloat(getComputedStyle(body).paddingRight) + gap}px`;
    return () => {
      document.removeEventListener('keydown', onKey);
      body.style.overflow = prev.overflow;
      body.style.paddingRight = prev.paddingRight;
    };
  }, [isOpen, close]);

  return (
    <>
      <div className="relative" role="region" aria-roledescription="carousel" aria-label={label}>
        <div ref={rail} onScroll={updateEdges} className={`flex snap-x snap-mandatory gap-4 overflow-x-auto lg:gap-5 ${s.rail}`}>
          {items.map((a, i) => {
            const p = a.photos[0]!;
            return (
              <a
                key={a.title}
                href={a.href}
                role="button"
                aria-haspopup="dialog"
                aria-expanded={active === i}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return; // keep open-in-new-tab
                  e.preventDefault();
                  open(i, e.currentTarget);
                }}
                onKeyDown={(e) => {
                  if (e.key === ' ') {
                    e.preventDefault();
                    open(i, e.currentTarget);
                  }
                }}
                className={`block w-[17.5rem] shrink-0 snap-start text-left lg:w-[18.75rem] ${s.tile}`}
              >
                <div className={s.tilePhoto}>
                  <Image src={p.src} alt={p.alt} fill sizes="300px" className="object-cover" />
                </div>
                <div className={s.tileBody}>
                  <p className={s.loc}>{a.city}</p>
                  <h3 className={s.tileTitle}>{a.title}</h3>
                </div>
              </a>
            );
          })}
        </div>
        {(['prev', 'next'] as const).map((d) => {
          const disabled = d === 'prev' ? edges.start : edges.end;
          return (
            <button
              key={d}
              type="button"
              aria-label={d === 'prev' ? 'Scroll left' : 'Scroll right'}
              disabled={disabled}
              onClick={() => scrollRail(d === 'prev' ? -1 : 1)}
              className={`absolute top-1/2 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-pill bg-surface text-ink-900 shadow-panel transition-opacity hover:text-primary disabled:pointer-events-none disabled:opacity-0 lg:grid ${
                d === 'prev' ? '-left-6' : '-right-6'
              }`}
            >
              {d === 'prev' ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
            </button>
          );
        })}
      </div>

      {active !== null && createPortal(<ActivityPanel item={items[active]!} shown={shown} onClose={close} onClosed={finishClose} />, document.body)}
    </>
  );
}

function ActivityPanel({ item, shown, onClose, onClosed }: { item: ActivityItem; shown: boolean; onClose: () => void; onClosed: () => void }) {
  const panel = useRef<HTMLElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const [main, ...more] = item.photos;
  const thumbs = more.slice(0, 3);

  useEffect(() => {
    closeBtn.current?.focus({ preventScroll: true });
  }, []);

  // Tab and Shift+Tab cycle inside the panel.
  const trapTab = (e: React.KeyboardEvent) => {
    if (e.key !== 'Tab' || !panel.current) return;
    const els = [...panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
    const first = els[0], last = els[els.length - 1];
    if (!first || !last) return;
    if (e.shiftKey && (document.activeElement === first || !panel.current.contains(document.activeElement))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  return (
    <div className={`${s.layer} ${shown ? s.shown : ''}`}>
      <div className={s.dim} aria-hidden onClick={onClose} />
      <aside
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={item.title}
        className={s.panel}
        onKeyDown={trapTab}
        onTransitionEnd={(e) => {
          if (e.target === e.currentTarget && e.propertyName === 'transform' && !shown) onClosed();
        }}
      >
        <div className={s.closeBar}>
          <button ref={closeBtn} type="button" aria-label="Close" onClick={onClose} className={s.closeRound}>
            <X aria-hidden className="h-5 w-5" />
          </button>
        </div>

        {main && (
          <div className={s.photo}>
            <Image src={main.src} alt={main.alt} fill sizes="(max-width: 520px) 100vw, 470px" className="object-cover" />
          </div>
        )}
        {thumbs.length > 0 && (
          <ul className={s.thumbs}>
            {thumbs.map((t) => (
              <li key={t.src} className={s.thumb}>
                <Image src={t.src} alt={t.alt} fill sizes="150px" className="object-cover" />
              </li>
            ))}
          </ul>
        )}

        <div className={s.body}>
          <p className={s.loc}>{item.city}</p>
          <h2 className={s.title}>{item.title}</h2>
          <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-small text-ink-500">
            <span className="inline-flex items-center gap-1"><Clock aria-hidden className="h-4 w-4" /> {item.duration}</span>
            <span aria-hidden>·</span>
            <Rating value={item.rating} count={item.reviews} />
          </div>
          <Badges item={item} />
          {item.description && <p className="mt-4 text-body text-ink-600">{item.description}</p>}
          <p className={`mt-5 text-small text-ink-500 ${s.price}`}>
            from <span className={s.amount}>{item.priceLabel}</span> per person
          </p>
          <div className="mt-6 flex flex-col items-stretch gap-2">
            <Link href={item.href} className="btn-cta py-3">View details &amp; book</Link>
            <button type="button" onClick={onClose} className={`py-2.5 text-small font-semibold text-primary underline-offset-4 hover:underline ${s.textBtn}`}>
              Close
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
