'use client';

import { Check, Download, Heart, Share2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { track } from '@/lib/analytics';
import { useWishlist } from '../PackageCard';
import { useDetail } from './DetailState';
import s from './detail.module.css';

export const SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'itinerary', label: 'Itinerary' },
  { id: 'inclusions', label: 'Inclusions' },
  { id: 'prices', label: 'Hotels & prices' },
  { id: 'info', label: 'Important info' },
];

const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: reduce() ? 'auto' : 'smooth', block: 'start' });
  history.replaceState(history.state, '', `#${id}`);
}

/**
 * Sticky section tabs, shown once the hero has scrolled away. The green underline follows the section in view
 * (IntersectionObserver, no scroll listener). Right side: share, download PDF (print view), save.
 */
export function SectionNav({ hasReviews = false }: { hasReviews?: boolean }) {
  const { pkg } = useDetail();
  const [shown, setShown] = useState(false);
  const [active, setActive] = useState('overview');
  const [copied, setCopied] = useState(false);
  const [saved, toggleSaved] = useWishlist(pkg.slug);
  const sections = hasReviews ? [...SECTIONS, { id: 'reviews', label: 'Reviews' }] : SECTIONS;
  const tabs = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hero = document.getElementById('top');
    if (!hero) return;
    const io = new IntersectionObserver(([e]) => setShown(!e?.isIntersecting), { rootMargin: '-80px 0px 0px 0px' });
    io.observe(hero);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const els = sections.map((x) => document.getElementById(x.id)).filter((x): x is HTMLElement => !!x);
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (vis) setActive(vis.target.id);
      },
      { rootMargin: '-30% 0px -60% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [sections]);

  // Keep the active tab visible in the horizontally scrolling tab row on small screens.
  useEffect(() => {
    const row = tabs.current, tab = row?.querySelector<HTMLElement>(`[data-id="${active}"]`);
    if (row && tab && row.scrollWidth > row.clientWidth) row.scrollTo({ left: tab.offsetLeft - 16 });
  }, [active]);

  const share = async () => {
    const url = window.location.href.split('#')[0]!;
    track('share', { package: pkg.slug });
    if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
      try { await navigator.share({ title: pkg.title, text: pkg.description, url }); } catch { /* cancelled */ }
      return;
    }
    try { await navigator.clipboard.writeText(url); setCopied(true); window.setTimeout(() => setCopied(false), 1800); } catch { /* ignore */ }
  };
  const pdf = () => {
    track('pdf_download', { package: pkg.slug });
    window.print();
  };

  return (
    <div className={`${s.nav} ${shown ? s.navOn : ''}`} aria-hidden={!shown} inert={!shown}>
      <div className={`container-av ${s.navInner}`}>
        <nav aria-label="Package sections" className={s.navTabs} ref={tabs}>
          {sections.map((x) => (
            <a
              key={x.id} href={`#${x.id}`} data-id={x.id} aria-current={active === x.id ? 'true' : undefined}
              className={active === x.id ? s.navTabOn : undefined}
              onClick={(e) => { e.preventDefault(); scrollToId(x.id); }}
            >
              {x.label}
            </a>
          ))}
        </nav>
        <div className={s.navTools}>
          <button type="button" onClick={share} aria-label={copied ? 'Link copied' : 'Share this trip'}>
            {copied ? <Check aria-hidden size={18} /> : <Share2 aria-hidden size={18} />}<span>{copied ? 'Copied' : 'Share'}</span>
          </button>
          <button type="button" onClick={pdf} aria-label="Download PDF itinerary">
            <Download aria-hidden size={18} /><span>PDF</span>
          </button>
          <button type="button" onClick={toggleSaved} aria-pressed={saved} aria-label={saved ? 'Remove from saved trips' : 'Save this trip'}>
            <Heart aria-hidden size={18} fill={saved ? 'currentColor' : 'none'} className={saved ? s.savedHeart : undefined} /><span>Save</span>
          </button>
        </div>
      </div>
      <p role="status" className="sr-only">{copied ? 'Link copied to clipboard' : ''}</p>
    </div>
  );
}
