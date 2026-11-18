'use client';

import { inr, lowestPrice } from '@/lib/trips';
import { useDest } from '../DestinationContext';
import nav from '@/components/trip/section-nav.module.css';
import u from '../ui/ui.module.css';
import { useListing } from './ListingState';

/**
 * Right side of the listing's section bar on desktop (components/trip/SectionNav): package count and lowest price from
 * the data, and "Get free quote". When the sticky quote card is on screen the button moves focus into its form;
 * otherwise it opens the same form in the page's quote drawer, so the page doesn't jump.
 */
export function ListingNavSummary() {
  const { openQuote } = useListing();
  const { packages } = useDest();

  const quote = () => {
    const card = document.getElementById('quote-card-title')?.closest('section');
    const r = card?.getBoundingClientRect();
    const onScreen = !!card && !!r && r.width > 0 && r.top < window.innerHeight - 80 && r.bottom > 160;
    const field = card?.querySelector<HTMLElement>('input, select, textarea');
    if (onScreen && field) field.focus();
    else openQuote('listing-section-nav');
  };

  return (
    <>
      <p className={nav.price}>
        {packages.length ? <><strong>{packages.length}{packages.length === 1 ? ' package' : ' packages'}</strong> · from <strong>{inr(lowestPrice(packages))}</strong></> : <strong>Tailor-made trips</strong>}
      </p>
      <button type="button" className={`${u.btn} ${u.btnPrimary} ${u.btnSm}`} onClick={quote}>
        Get free quote
      </button>
    </>
  );
}
