'use client';

import Image from '@/components/ui/Image';
import Link from 'next/link';
import { ArrowRight, Bed, Bus, Camera, ChevronLeft, ChevronRight, Plane, Stamp, UserRound, Utensils } from 'lucide-react';
import { useEffect, useRef, useState, type ComponentType } from 'react';
import type { InclusionKey, Package } from '@/data/destinations/types';
import { track } from '@/lib/analytics';
import { HeartButton } from '@/components/wishlist/HeartButton';
import { durationLabel, fromPrice, inr, packageHref, routeParts, TIER_LABEL, TIER_STARS, tiersOf, wasPrice, wishFromPackage } from '@/lib/trips';
import { useDest } from './DestinationContext';
import { focalStyle } from './focal';
import u from './ui/ui.module.css';
import s from './card.module.css';

export const INCLUSION_META: Record<InclusionKey, { label: string; Icon: ComponentType<{ size?: number; 'aria-hidden'?: boolean }> }> = {
  hotels: { label: 'Hotels', Icon: Bed },
  sightseeing: { label: 'Sightseeing', Icon: Camera },
  transfers: { label: 'Transfers', Icon: Bus },
  meals: { label: 'Meals', Icon: Utensils },
  visa: { label: 'Visa', Icon: Stamp },
  tourManager: { label: 'Tour manager', Icon: UserRound },
};


/** Photo carousel: native swipe (scroll-snap), round arrows on hover, dots. Index updates only when it changes. */
function Gallery({ pkg, eager, sizes }: { pkg: Package; eager: boolean; sizes: string }) {
  const { img } = useDest();
  const track$ = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const count = pkg.images.length;
  useEffect(() => {
    const el = track$.current;
    if (!el) return;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const i = Math.round(el.scrollLeft / Math.max(1, el.clientWidth));
        setIndex((prev) => (prev === i ? prev : i));
      });
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => { el.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, []);
  const go = (to: number) => {
    const el = track$.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({ left: Math.max(0, Math.min(count - 1, to)) * el.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
  };
  return (
    <div className={s.gallery}>
      <div ref={track$} className={s.slides} aria-label={`${pkg.title}: photos`} role="group" tabIndex={0}>
        {pkg.images.map((key, i) => {
          const im = img(key);
          return (
            <div key={key} className={`${s.slide} ${u.shimmer}`} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${count}: ${im.caption}`}>
              <Image
                src={im.src} alt={i === 0 ? im.alt : ''} fill sizes={sizes} placeholder={im.blurDataURL ? 'blur' : 'empty'} blurDataURL={im.blurDataURL}
                loading={eager && i === 0 ? 'eager' : 'lazy'} className={i === 0 ? s.mainPhoto : undefined} style={focalStyle(im)}
              />
            </div>
          );
        })}
      </div>
      {count > 1 && (
        <>
          <button type="button" className={`${s.arrow} ${s.arrowPrev}`} aria-label="Previous photo" disabled={index === 0} onClick={() => go(index - 1)}>
            <ChevronLeft aria-hidden size={18} />
          </button>
          <button type="button" className={`${s.arrow} ${s.arrowNext}`} aria-label="Next photo" disabled={index === count - 1} onClick={() => go(index + 1)}>
            <ChevronRight aria-hidden size={18} />
          </button>
          <div className={s.dots} aria-hidden>
            {pkg.images.map((k, i) => <span key={k} className={i === index ? s.dotOn : undefined} />)}
          </div>
        </>
      )}
    </div>
  );
}

type Props = {
  pkg: Package;
  view?: 'grid' | 'list' | 'compact';
  /** First cards above the fold load their photo eagerly. */
  eager?: boolean;
  compare?: { checked: boolean; disabled: boolean; onChange: (checked: boolean) => void };
  position?: number;
};

export function PackageCard({ pkg, view = 'grid', eager = false, compare, position }: Props) {
  const { config, img } = useDest();
  const price = fromPrice(pkg);
  const tiers = tiersOf(pkg);
  const { shown, extra } = routeParts(pkg);
  const href = packageHref(pkg);
  const sizes = view === 'list' ? '(min-width: 1024px) 300px, (min-width: 640px) 40vw, 100vw' : view === 'compact' ? '(min-width: 1024px) 300px, (min-width: 640px) 45vw, 90vw' : '(min-width: 1280px) 280px, (min-width: 1024px) 34vw, (min-width: 640px) 48vw, 100vw';
  // Packages without hotel tiers in their data show no hotel category.
  const tierLabel = !tiers.length ? null : tiers.length > 1 ? `${TIER_STARS[tiers[0]!]}–${TIER_STARS[tiers[tiers.length - 1]!]}★ hotels` : `${TIER_LABEL[tiers[0]!]} ${TIER_STARS[tiers[0]!]}★`;
  const included = (Object.keys(INCLUSION_META) as InclusionKey[]).filter((k) => pkg.inclusions[k]);
  const onOpen = () => track('package_click', { package: pkg.slug, position: position ?? 0 });

  return (
    <article className={`${s.card} ${s[view]}`} aria-labelledby={`pkg-${pkg.slug}`}>
      <div className={s.media}>
        <Gallery pkg={pkg} eager={eager} sizes={sizes} />
        {pkg.badge && <span className={s.badge}>{pkg.badge}</span>}
        <HeartButton item={wishFromPackage(pkg, img(pkg.images[0]!), config.name)} className={s.heart} />
      </div>

      <div className={s.body}>
        <ul className={s.chips} aria-label="Trip facts">
          <li className={`${u.pill} ${u.pillGreen}`}>{durationLabel(pkg)}</li>
          {pkg.tripType && <li className={u.pill}>{pkg.tripType}</li>}
          {tierLabel && <li className={u.pill}>{tierLabel}</li>}
          {pkg.rating && pkg.reviewCount ? <li className={u.pill}>★ {pkg.rating.toFixed(1)} ({pkg.reviewCount >= 1000 ? `${(pkg.reviewCount / 1000).toFixed(1)}k` : pkg.reviewCount})</li> : null}
        </ul>

        <h3 id={`pkg-${pkg.slug}`} className={s.title}>
          <Link href={href} className={s.stretched} onClick={onOpen}>{pkg.title}</Link>
        </h3>

        <p className={s.route}>
          {shown.join(' · ')}
          {extra.length > 0 && (
            <span className={s.more} tabIndex={0} aria-label={`and ${extra.join(', ')}`}>
              +{extra.length}
              <span role="tooltip" className={s.tip}>{extra.join(' · ')}</span>
            </span>
          )}
        </p>

        {view !== 'compact' && pkg.description && <p className={s.desc}>{pkg.description}</p>}

        <ul className={s.incl} aria-label="Included">
          {included.map((k) => {
            const { label, Icon } = INCLUSION_META[k];
            return <li key={k}><Icon aria-hidden size={17} />{label}</li>;
          })}
          {pkg.flightsIncluded ? <li><Plane aria-hidden size={17} />Flights</li> : <li className={s.optional}><Plane aria-hidden size={17} />Flights: optional</li>}
        </ul>

        <div className={s.foot}>
          <div className={s.price}>
            {pkg.discountPct ? (
              <p className={s.was}>
                <s>{inr(wasPrice(pkg, price))}</s>
                <span className={`${u.pill} ${u.pillAccent}`}>{pkg.discountPct}% OFF</span>
              </p>
            ) : null}
            <p className={s.now}>
              <small>From</small> <strong>{inr(price)}</strong> <small>per adult</small>
            </p>
            <p className={s.terms}>{pkg.taxes ? <>on twin sharing · taxes {pkg.taxes}</> : 'on twin sharing'}</p>
          </div>
          <div className={s.actions}>
            <Link href={href} className={`${u.btn} ${u.btnPrimary} ${u.btnSm} ${u.btnArrow} ${s.cta}`} onClick={onOpen} aria-label={`View trip: ${pkg.title}`}>
              View trip <ArrowRight aria-hidden size={16} />
            </Link>
            {compare && (
              <label className={s.compare}>
                <input type="checkbox" checked={compare.checked} disabled={compare.disabled && !compare.checked} onChange={(e) => compare.onChange(e.target.checked)} />
                Compare
              </label>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

/** Placeholder card in the cream shimmer while results load. */
export function PackageCardSkeleton() {
  return (
    <div className={`${s.card} ${s.grid} ${s.skeleton}`} aria-hidden>
      <div className={`${s.media} ${u.shimmer}`} />
      <div className={s.body}>
        <div className={u.shimmer} style={{ height: 22, width: '60%', borderRadius: 8 }} />
        <div className={u.shimmer} style={{ height: 18, width: '90%', borderRadius: 8 }} />
        <div className={u.shimmer} style={{ height: 14, width: '75%', borderRadius: 8 }} />
        <div className={u.shimmer} style={{ height: 40, width: '50%', borderRadius: 8, marginTop: 'auto' }} />
      </div>
    </div>
  );
}
