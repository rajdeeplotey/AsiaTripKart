'use client';

// Kept on purpose, owner's request: the previous trip page's overview (photo mosaic, highlights, inclusion row) is no
// longer rendered (components/trip-page); its Lightbox, Place pop-overs and galleryOf are used by the new trip page.

import Image from '@/components/ui/Image';
import PhotoImage from '@/components/ui/PhotoImage';
import { Building2, Camera, ChevronLeft, ChevronRight, Landmark, PartyPopper, PawPrint, Plane, ShoppingBag, Sunset, TreePalm, Utensils, Waves } from 'lucide-react';
import { Fragment, useEffect, useId, useRef, useState } from 'react';
import type { ImageKey, InclusionKey, Package } from '@/data/destinations/types';
import { useDest } from '../DestinationContext';
import { focalStyle } from '../focal';
import { INCLUSION_META } from '../PackageCard';
import { Dialog } from '../ui/Dialog';
import u from '../ui/ui.module.css';
import s from './detail.module.css';

const HIGHLIGHT_ICONS = { boat: Waves, temple: Landmark, villa: TreePalm, food: Utensils, elephant: PawPrint, beach: TreePalm, city: Building2, festival: PartyPopper, sunset: Sunset, shopping: ShoppingBag } as const;

/** Where a photo comes from, for the lightbox credit line ("Unsplash", "Pexels", "Wikimedia Commons"). */
function creditSource(c: { source: string; licence?: string }) {
  if (c.source.includes('pexels.com')) return 'Pexels';
  if (c.source.includes('unsplash.com')) return 'Unsplash';
  if (c.source.includes('wikimedia.org')) return 'Wikimedia Commons';
  return c.licence ?? 'Source';
}

/** Package photos first, then the photos of its sightseeing (all real, matching photos), without repeats. */
export function galleryOf(pkg: Package): ImageKey[] {
  const keys = [...pkg.images, ...pkg.itinerary.flatMap((d) => d.sightseeing.map((x) => x.image).filter((k): k is ImageKey => !!k))];
  return [...new Set(keys)];
}

export function Place({ name }: { name: string }) {
  const { config, img } = useDest();
  const info = config.places[name];
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);
  if (!info) return <strong>{name}</strong>;
  const im = info.image ? img(info.image) : null;
  return (
    <span ref={ref} className={s.place}>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>{name}</button>
      {open && (
        <span id={id} role="note" className={s.placePop}>
          {im && <span className={s.placeImg}><Image src={im.src} alt="" fill sizes="260px" /></span>}
          <span className={s.placeText}><b>{name}</b>{info.blurb}</span>
        </span>
      )}
    </span>
  );
}

/** Full-screen lightbox: swipe (scroll-snap), arrows, ← → keys, counter and captions. */
export function Lightbox({ keys, start, open, onClose }: { keys: ImageKey[]; start: number; open: boolean; onClose: () => void }) {
  const { img } = useDest();
  const [index, setIndex] = useState(start);
  const track = useRef<HTMLDivElement | null>(null);
  useEffect(() => { if (open) setIndex(start); }, [open, start]);
  // Jump to the start image once when opened (instant); after that, index follows swipes, arrows and keys.
  useEffect(() => {
    const el = track.current;
    if (open && el) requestAnimationFrame(() => { el.scrollLeft = start * el.clientWidth; });
  }, [open, start]);
  useEffect(() => {
    const el = track.current;
    if (!open || !el) return;
    let raf = 0;
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; setIndex(Math.round(el.scrollLeft / Math.max(1, el.clientWidth))); }); };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => { el.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, [open]);
  const go = (to: number) => {
    const el = track.current;
    if (!el) return;
    const i = (to + keys.length) % keys.length;
    el.scrollTo({ left: i * el.clientWidth, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'ArrowRight') go(index + 1); if (e.key === 'ArrowLeft') go(index - 1); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  });
  const cur = img(keys[index] ?? keys[0]!);
  return (
    <Dialog open={open} onClose={onClose} title={`Photo ${index + 1} of ${keys.length}`} variant="full">
      <div className={s.lb}>
        <div ref={track} className={s.lbTrack} aria-live="polite" tabIndex={0} aria-label="Photos: swipe or use the arrow keys">
          {keys.map((k, i) => {
            const im = img(k);
            return (
              <figure key={k} className={s.lbSlide} aria-hidden={i !== index}>
                <Image src={im.src} alt={im.alt} fill sizes="100vw" quality={80} loading={Math.abs(i - start) <= 1 ? 'eager' : 'lazy'} />
              </figure>
            );
          })}
        </div>
        <button type="button" className={`${s.lbArrow} ${s.lbPrev}`} aria-label="Previous photo" onClick={() => go(index - 1)}><ChevronLeft aria-hidden size={26} /></button>
        <button type="button" className={`${s.lbArrow} ${s.lbNext}`} aria-label="Next photo" onClick={() => go(index + 1)}><ChevronRight aria-hidden size={26} /></button>
        <p className={s.lbCaption}>
          <span>{index + 1} / {keys.length}</span> {cur.caption} · <small>Photo: {cur.credit.photographer} / {creditSource(cur.credit)}</small>
        </p>
      </div>
    </Dialog>
  );
}

export function Overview({ pkg }: { pkg: Package }) {
  const { img } = useDest();
  const keys = galleryOf(pkg);
  const [lb, setLb] = useState<number | null>(null);
  const parts = pkg.overview ? pkg.overview.split(/\[\[(.+?)\]\]/g) : [];
  const included = (Object.keys(INCLUSION_META) as InclusionKey[]).filter((k) => pkg.inclusions[k]);
  const shown = keys.slice(0, 5);
  return (
    <section id="overview" className={s.section} aria-labelledby="overview-title">
      <p className={u.kicker}>Overview</p>
      <h2 id="overview-title" className={u.h2}>What makes this trip <em>special</em></h2>
      {parts.length > 0 && (
        <p className={s.overviewText}>
          {parts.map((part, i) => (i % 2 ? <Place key={i} name={part} /> : <Fragment key={i}>{part}</Fragment>))}
        </p>
      )}

      <div className={s.gallery}>
        {shown.map((k, i) => {
          const im = img(k);
          return (
            <button key={k} type="button" className={`${s.gItem} ${i === 0 ? s.gMain : ''} ${u.photo}`} data-photo-box onClick={() => setLb(i)} aria-label={`Open photo: ${im.caption}`}>
              <PhotoImage src={im.src} alt={im.alt} fill sizes={i === 0 ? '(min-width: 1024px) 520px, 100vw' : '(min-width: 1024px) 200px, 50vw'} placeholder={im.blurDataURL ? 'blur' : 'empty'} blurDataURL={im.blurDataURL} style={focalStyle(im)} />
            </button>
          );
        })}
        {keys.length > 1 && (
          <button type="button" className={s.gAll} onClick={() => setLb(0)}>
            <Camera aria-hidden size={16} /> See all {keys.length} photos
          </button>
        )}
      </div>

      {pkg.highlights.length > 0 && (
        <>
          <h3 className={s.h3}>Highlights</h3>
          <ul className={s.highlights}>
            {pkg.highlights.map((h) => {
              const Icon = HIGHLIGHT_ICONS[h.icon];
              return <li key={h.text}><span><Icon aria-hidden size={20} strokeWidth={1.7} /></span>{h.text}</li>;
            })}
          </ul>
        </>
      )}

      <ul className={s.inclRow} aria-label="What’s included">
        {included.map((k) => {
          const { label, Icon } = INCLUSION_META[k];
          return <li key={k}><Icon aria-hidden size={20} />{label}</li>;
        })}
        {pkg.flightsIncluded ? <li><Plane aria-hidden size={20} />Flights</li> : <li className={s.inclOptional}><Plane aria-hidden size={20} />Flights: optional</li>}
      </ul>
      <Lightbox keys={keys} start={lb ?? 0} open={lb !== null} onClose={() => setLb(null)} />
    </section>
  );
}
