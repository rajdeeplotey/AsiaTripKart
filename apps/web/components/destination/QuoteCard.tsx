'use client';

import { MessageCircle } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { WHATSAPP_HREF } from '@/lib/content';
import { inr } from '@/lib/trips';
import { useDestOptional } from './DestinationContext';
import { Dialog } from './ui/Dialog';
import { QuoteForm, type TripPrefill } from './QuoteForm';
import u from './ui/ui.module.css';
import s from './quote.module.css';

/** Sticky "Get your free quote" card for the right column (desktop). */
export function QuoteCard({ fromPrice, source, packageSlug, prefill }: { fromPrice: number; source: string; packageSlug?: string; prefill?: TripPrefill }) {
  // A destination without packages has no "from" price yet.
  return (
    <section className={s.card} aria-labelledby="quote-card-title">
      <div className={s.cardHead}>
        <h2 id="quote-card-title" className={s.cardTitle}>Get your free <em>quote</em></h2>
        {fromPrice > 0 ? <p className={s.cardFrom}>From <strong>{inr(fromPrice)}</strong> per person</p> : <p className={s.cardFrom}>Tailor-made, <strong>free</strong> and no obligation</p>}
      </div>
      <div className={s.cardBody}>
        <QuoteForm source={source} packageSlug={packageSlug} prefill={prefill} />
      </div>
    </section>
  );
}

/** Quote form in a drawer / sheet (hero "Help me plan my trip", mobile bar, promo cards). */
export function QuoteDialog({ open, onClose, source, packageSlug, prefill, variant = 'sheet' }: { open: boolean; onClose: () => void; source: string; packageSlug?: string; prefill?: TripPrefill; variant?: 'sheet' | 'drawer' }) {
  return (
    <Dialog open={open} onClose={onClose} title="Get your free quote" variant={variant} size="sm">
      <QuoteForm source={source} packageSlug={packageSlug} prefill={prefill} onDone={onClose} />
    </Dialog>
  );
}

/** How far (px) or how long (ms) the visitor must scroll up before a tucked bar comes back. */
const SHOW_AFTER_PX = 48;
const SHOW_AFTER_MS = 250;

/**
 * `autoHide` (the country page, prompt M4): scrolling down slides the bar down behind the tab bar (300ms, transform
 * only); scrolling up brings it back, but only after about 48px or a quarter of a second of scrolling up; a downward
 * swipe on the bar itself tucks it away too. The page keeps its room for the bar, so it never covers content.
 */
function useAutoHide(bar: React.RefObject<HTMLDivElement | null>, on: boolean) {
  useEffect(() => {
    const el = bar.current;
    if (!on || !el) return;
    const small = window.matchMedia('(max-width: 1023.98px)');
    let hidden = false;
    const set = (h: boolean) => {
      if (h === hidden) return;
      hidden = h;
      if (h) el.dataset.tucked = '';
      else delete el.dataset.tucked;
      el.inert = h;
      // Others that stack on the bar (the compare bar, listing.module.css) follow it down and up.
      if (h) document.documentElement.dataset.quoteBar = 'tucked';
      else delete document.documentElement.dataset.quoteBar;
    };
    let lastY = window.scrollY;
    let down = 0;
    let up = 0;
    let upSince = 0;
    let lastUp = 0;
    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - lastY;
      lastY = y;
      if (!small.matches) return set(false);
      if (y <= 0) return set(false);
      if (!dy) return;
      const now = performance.now();
      if (dy > 0) {
        up = 0;
        down += dy;
        if (down > 6) set(true);
      } else {
        down = 0;
        // A pause in scrolling up starts the count again.
        if (now - lastUp > 180) { up = 0; upSince = now; }
        lastUp = now;
        up -= dy;
        if (hidden && (up >= SHOW_AFTER_PX || now - upSince >= SHOW_AFTER_MS)) set(false);
      }
    };
    // A downward swipe on the bar: it follows the finger, and tucks away past 28px (else springs back).
    let y0 = 0;
    let dragging = false;
    const start = (e: TouchEvent) => { y0 = e.touches[0]?.clientY ?? 0; dragging = true; };
    const move = (e: TouchEvent) => {
      if (!dragging) return;
      const d = (e.touches[0]?.clientY ?? y0) - y0;
      el.style.transition = 'none';
      el.style.transform = `translateY(${Math.max(0, d)}px)`;
    };
    const end = (e: TouchEvent) => {
      if (!dragging) return;
      dragging = false;
      const d = (e.changedTouches[0]?.clientY ?? y0) - y0;
      el.style.removeProperty('transition');
      el.style.removeProperty('transform');
      if (d > 28) { set(true); down = 0; up = 0; }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    el.addEventListener('touchstart', start, { passive: true });
    el.addEventListener('touchmove', move, { passive: true });
    el.addEventListener('touchend', end, { passive: true });
    el.addEventListener('touchcancel', end, { passive: true });
    return () => {
      delete document.documentElement.dataset.quoteBar;
      window.removeEventListener('scroll', onScroll);
      el.removeEventListener('touchstart', start);
      el.removeEventListener('touchmove', move);
      el.removeEventListener('touchend', end);
      el.removeEventListener('touchcancel', end);
    };
  }, [bar, on]);
}

/** Mobile & tablet: "From ₹X" + "Get free quote" (opens the form in a bottom sheet) + WhatsApp. */
export function MobileQuoteBar({ fromPrice, label = 'From', source, packageSlug, prefill, cta = 'Get free quote', autoHide = false }: { fromPrice: number; label?: string; source: string; packageSlug?: string; prefill?: TripPrefill; cta?: string; autoHide?: boolean }) {
  const [open, setOpen] = useState(false);
  const name = useDestOptional()?.config.name ?? 'Thailand';
  const barRef = useRef<HTMLDivElement>(null);
  useAutoHide(barRef, autoHide);
  return (
    <>
      <div className={s.barSpacer} aria-hidden data-noprint />
      <div ref={barRef} className={autoHide ? `${s.bar} ${s.barAuto}` : s.bar} data-noprint>
        {fromPrice > 0 ? (
          <p className={s.barPrice}>
            <small>{label}</small>
            <strong>{inr(fromPrice)}</strong> <small style={{ display: 'inline' }}>/ person</small>
          </p>
        ) : (
          <p className={s.barPrice}><small>Tailor-made</small><strong>Free quote</strong></p>
        )}
        <button type="button" className={`${u.btn} ${u.btnPrimary}`} onClick={() => setOpen(true)}>{cta}</button>
        <a className={s.wa} href={WHATSAPP_HREF} target="_blank" rel="noopener noreferrer" aria-label={`Chat with a ${name} expert on WhatsApp`}>
          <MessageCircle aria-hidden size={22} />
        </a>
      </div>
      <QuoteDialog open={open} onClose={() => setOpen(false)} source={`${source}-mobile-bar`} packageSlug={packageSlug} prefill={prefill} />
    </>
  );
}
