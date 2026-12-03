'use client';

// Kept on purpose, owner's request: part of the previous trip page, no longer rendered (the trip page is now
// components/trip-page). Its exported helpers may still be used there.

import { Check, Download, Share2 } from 'lucide-react';
import { useState } from 'react';
import { track } from '@/lib/analytics';
import { fromPrice, inr, wishFromPackage } from '@/lib/trips';
import { useDest } from '../DestinationContext';
import { HeartButton } from '@/components/wishlist/HeartButton';
import nav from '@/components/trip/section-nav.module.css';
import u from '../ui/ui.module.css';
import { useDetail } from './DetailState';

/**
 * Right side of the trip section bar on desktop (components/trip/SectionNav): the package's from-price, share and
 * "Download PDF" (both were on the previous section bar), "Get free quote" (the page's quote dialog) and the wishlist
 * heart.
 */
export function NavSummary() {
  const { pkg, openQuote } = useDetail();
  const { config, img } = useDest();
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = window.location.href.split('#')[0]!;
    track('share', { package: pkg.slug });
    if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
      try { await navigator.share({ title: pkg.title, text: pkg.description ?? pkg.title, url }); } catch { /* cancelled */ }
      return;
    }
    try { await navigator.clipboard.writeText(url); setCopied(true); window.setTimeout(() => setCopied(false), 1800); } catch { /* ignore */ }
  };
  const pdf = () => {
    track('pdf_download', { package: pkg.slug });
    window.print();
  };

  return (
    <>
      <p className={nav.price}>
        From <strong>{inr(fromPrice(pkg))}</strong> / person
      </p>
      <button type="button" className={nav.iconBtn} onClick={share} aria-label={copied ? 'Link copied' : 'Share this trip'} title={copied ? 'Link copied' : 'Share'}>
        {copied ? <Check aria-hidden size={18} /> : <Share2 aria-hidden size={18} />}
      </button>
      <button type="button" className={nav.iconBtn} onClick={pdf} aria-label="Download PDF itinerary" title="Download PDF">
        <Download aria-hidden size={18} />
      </button>
      <button type="button" className={`${u.btn} ${u.btnPrimary} ${u.btnSm}`} onClick={() => openQuote('section-nav')}>
        Get free quote
      </button>
      <HeartButton item={wishFromPackage(pkg, img(pkg.images[0]!), config.name)} stop={false} className={nav.iconBtn} />
      <span role="status" className="sr-only">{copied ? 'Link copied to clipboard' : ''}</span>
    </>
  );
}
