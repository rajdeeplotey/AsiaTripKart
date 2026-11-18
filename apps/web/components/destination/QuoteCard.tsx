'use client';

import { MessageCircle } from 'lucide-react';
import { useState } from 'react';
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

/** Mobile & tablet: "From ₹X" + "Get free quote" (opens the form in a bottom sheet) + WhatsApp. */
export function MobileQuoteBar({ fromPrice, label = 'From', source, packageSlug, prefill, cta = 'Get free quote' }: { fromPrice: number; label?: string; source: string; packageSlug?: string; prefill?: TripPrefill; cta?: string }) {
  const [open, setOpen] = useState(false);
  const name = useDestOptional()?.config.name ?? 'Thailand';
  return (
    <>
      <div className={s.barSpacer} aria-hidden data-noprint />
      <div className={s.bar} data-noprint>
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
