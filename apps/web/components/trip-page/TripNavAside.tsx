'use client';

import Link from 'next/link';
import { Check, Download, Share2 } from 'lucide-react';
import { useState } from 'react';
import { useDest } from '@/components/destination/DestinationContext';
import { useDetail } from '@/components/destination/detail/DetailState';
import nav from '@/components/trip/section-nav.module.css';
import { HeartButton } from '@/components/wishlist/HeartButton';
import { track } from '@/lib/analytics';
import { fromPrice, inr, wishFromPackage } from '@/lib/trips';
import { useTrip } from './TripState';
import t from './trip.module.css';

/** Right side of the trip page's section bar (desktop): from-price, share, Download PDF, save, and a small "Book now". */
export function TripNavAside() {
  const { pkg } = useDetail();
  const { config, img } = useDest();
  const { bookUrl } = useTrip();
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
  const pdf = () => { track('pdf_download', { package: pkg.slug }); window.print(); };
  return (
    <>
      <p className={t.navPrice}>From <strong>{inr(fromPrice(pkg))}</strong> / person</p>
      <button type="button" className={nav.iconBtn} onClick={share} aria-label={copied ? 'Link copied' : 'Share this trip'} title={copied ? 'Link copied' : 'Share'}>
        {copied ? <Check aria-hidden size={18} /> : <Share2 aria-hidden size={18} />}
      </button>
      <button type="button" className={nav.iconBtn} onClick={pdf} aria-label="Download PDF itinerary" title="Download PDF">
        <Download aria-hidden size={18} />
      </button>
      <HeartButton item={wishFromPackage(pkg, img(pkg.images[0]!), config.name)} stop={false} className={nav.iconBtn} />
      <Link href={bookUrl} className={`${t.btn} ${t.btnFill} ${t.btnSm}`}>Book now</Link>
      <span role="status" className="sr-only">{copied ? 'Link copied to clipboard' : ''}</span>
    </>
  );
}
