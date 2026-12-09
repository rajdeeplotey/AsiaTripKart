'use client';

import Image from '@/components/ui/Image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { HeartButton } from '@/components/wishlist/HeartButton';
import { wishFromContent } from '@/lib/wishlist-content';
import { useEffect, useRef, useState, type MouseEvent, type RefObject } from 'react';
import { discountPercent, formatINR, packages, type Inclusion, type Package } from '@/lib/content';
import { photo } from '@/lib/images';
import { BestSellerPhotos } from './BestSellerPhotos';

type Filter = 'all' | Package['type'] | 'honeymoon';

const FILTERS: Array<{ id: Filter; label: string; match: (p: Package) => boolean }> = [
  { id: 'all', label: 'All', match: () => true },
  { id: 'beach', label: 'Beaches & islands', match: (p) => p.type === 'beach' },
  { id: 'city', label: 'City breaks', match: (p) => p.type === 'city' },
  { id: 'mountain', label: 'Mountains & culture', match: (p) => p.type === 'mountain' },
  { id: 'honeymoon', label: 'Honeymoon', match: (p) => p.themes.includes('honeymoon') },
];

// Flights are an optional add-on in the data, not an inclusion, so they are never listed here.
const INCLUDES: Partial<Record<Inclusion, string>> = { hotel: 'Hotel', meals: 'Breakfast', transfers: 'Transfers', sightseeing: 'Sightseeing' };

const SHOWN = 6;
const byBookings = (a: Package, b: Package) => (b.bookedThisWeek ?? 0) - (a.bookedThisWeek ?? 0);
const ranked = [...packages].sort(byBookings);
// "Booked this week" is social proof for the two busiest packages only.
const TOP_BOOKED = new Set(ranked.slice(0, 2).map((p) => p.slug));

/* 4 · Best-selling packages */
export function BestSellers() {
  const [filter, setFilter] = useState<Filter>('all');
  const active = FILTERS.find((f) => f.id === filter)!;
  const list = ranked.filter(active.match).slice(0, SHOWN);
  const chipsRef = useRef<HTMLDivElement>(null);
  useEdgeFade(chipsRef);

  return (
    <section
      id="packages"
      aria-label="Best-selling packages"
      className="section container-av lg:py-[calc(5rem*var(--fit))] scroll-mt-[var(--header-sticky-h)] [font-family:var(--aj-sans),var(--font-body)] lg:scroll-mt-[calc(var(--header-utility-h)+var(--header-h))]"
    >
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="max-w-2xl">
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.16em] text-primary max-md:text-[length:var(--m-label)] max-md:tracking-[0.14em]">Best sellers</p>
          <h2 className="mt-2 text-[calc(clamp(28px,3.4vw,40px)*var(--fit))] font-extrabold leading-[1.15] tracking-[-0.02em] text-[#052943] [font-family:var(--font-body)] [text-wrap:balance] max-lg:text-[length:var(--m-h2)] max-lg:leading-[1.2]">Holiday packages travellers love</h2>
          <p className="mt-2 text-[14.5px] text-ink-500 max-md:text-[length:var(--m-text-2)]">Hotels, transfers, sightseeing and breakfast included. Flights optional.</p>
        </div>
        <Link href="/tour-packages" className="text-small font-semibold text-primary underline-offset-4 hover:underline max-lg:inline-flex max-lg:min-h-11 max-lg:items-center">
          View all packages →
        </Link>
      </div>

      {/* Below 1024px (mobile M2): one row that swipes sideways, edge to edge, with a soft fade where more chips are
          hidden (useEdgeFade); the 4px padding holds the chips' 44px tap areas inside the scroll box. */}
      <div ref={chipsRef} role="group" aria-label="Filter packages" className="mb-[calc(1.75rem*var(--fit))] mt-[calc(22px*var(--fit))] flex flex-wrap gap-2 max-lg:no-scrollbar max-lg:mx-[calc(-1*var(--m-side))] max-lg:mb-5 max-lg:mt-4 max-lg:flex-nowrap max-lg:overflow-x-auto max-lg:overscroll-x-contain max-lg:px-[var(--m-side)] max-lg:py-1">
        {FILTERS.filter((f) => packages.some(f.match)).map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={filter === f.id}
            onClick={() => setFilter(f.id)}
            className={`rounded-pill border px-[14px] py-[7px] text-[13px] font-medium transition-colors max-lg:shrink-0 max-lg:whitespace-nowrap max-lg:relative max-lg:min-h-[var(--m-chip-h)] max-lg:py-0 max-lg:before:absolute max-lg:before:inset-x-0 max-lg:before:-inset-y-1 max-lg:before:content-[''] max-md:text-[length:var(--m-chip-text)] ${
              filter === f.id ? 'border-primary bg-primary-50 text-primary' : 'border-line bg-transparent text-ink-600 hover:border-line-strong'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <p role="status" className="py-10 text-center text-small text-ink-500">No packages in this category yet.</p>
      ) : (
        <ul className="grid gap-x-[22px] gap-y-[26px] max-md:gap-y-5 min-[600px]:grid-cols-2 min-[981px]:grid-cols-3">
          {list.map((p, n) => (
            <li key={p.slug} className="flex">
              <BestSellerCard pkg={p} showBooked={TOP_BOOKED.has(p.slug)} order={n} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function BestSellerCard({ pkg, showBooked, order }: { pkg: Package; showBooked: boolean; order: number }) {
  const [i, setI] = useState(0);
  const p = photo(pkg.photos[i]!);
  const many = pkg.photos.length > 1;
  const includes = pkg.inclusions.map((k) => INCLUDES[k]).filter(Boolean);
  const off = pkg.compareAt > pkg.price ? discountPercent(pkg.price, pkg.compareAt) : 0;

  // Controls sit above the card's stretched link, so they must not trigger it.
  const stop = (fn: () => void) => (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    fn();
  };

  return (
    <article className="group relative flex w-full flex-col">
      <div className="relative aspect-[4/calc(3*var(--fit))] overflow-hidden rounded-[14px] bg-line max-lg:aspect-[16/10]">
        {/* Desktop: one photo, changed by the arrows on hover. Below 1024px (mobile M2): the photo strip, which swipes
            and slides on by itself (BestSellerPhotos). Each wrapper is display: none at the other size, so only its
            own (lazy) photos load. */}
        <div className="max-lg:hidden">
          <Image
            key={p.src}
            src={p.src}
            alt={pkg.title}
            fill
            sizes="(min-width: 981px) 33vw, (min-width: 601px) 50vw, 100vw"
            className="animate-fade object-cover transition-transform duration-[600ms] ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        </div>
        <div className="lg:hidden">
          <BestSellerPhotos photos={pkg.photos.map((k) => ({ src: photo(k).src }))} href="/tour-packages" alt={pkg.title} offset={order * 1300} />
        </div>
        <span className="absolute left-3 top-3 rounded-pill bg-white px-2.5 py-1 text-[11.5px] font-semibold text-[#111827] max-lg:pointer-events-none max-lg:z-[3]">
          {pkg.nights}N/{pkg.nights + 1}D
        </span>
        {pkg.badge && (
          <span className="absolute bottom-3 left-3 rounded-[6px] bg-[rgba(10,16,15,0.62)] px-2 py-1 text-[11px] font-semibold text-white max-lg:pointer-events-none max-lg:z-[3]">{pkg.badge}</span>
        )}
        {many && (
          <>
            {/* Touch screens have no hover: the arrows always show there, with a 44px tap area. */}
            <div className="absolute inset-x-0 top-1/2 z-[2] flex -translate-y-1/2 justify-between px-2 max-lg:hidden opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100">
              <button type="button" aria-label="Previous photo" onClick={stop(() => setI((v) => (v - 1 + pkg.photos.length) % pkg.photos.length))} className="grid h-8 w-8 place-items-center rounded-pill bg-white/90 text-[#111827] max-lg:relative max-lg:before:absolute max-lg:before:-inset-1.5 max-lg:before:content-['']">
                <ChevronLeft aria-hidden className="h-4 w-4" />
              </button>
              <button type="button" aria-label="Next photo" onClick={stop(() => setI((v) => (v + 1) % pkg.photos.length))} className="grid h-8 w-8 place-items-center rounded-pill bg-white/90 text-[#111827] max-lg:relative max-lg:before:absolute max-lg:before:-inset-1.5 max-lg:before:content-['']">
                <ChevronRight aria-hidden className="h-4 w-4" />
              </button>
            </div>
            <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5 opacity-0 transition-opacity group-hover:opacity-100 max-lg:hidden" aria-hidden>
              {pkg.photos.map((_, d) => (
                <span key={d} className={`h-1.5 rounded-pill bg-white transition-all ${d === i ? 'w-4' : 'w-1.5 opacity-70'}`} />
              ))}
            </div>
          </>
        )}
        <HeartButton item={wishFromContent(pkg)} size={16} className="absolute right-3 top-3 z-[2] grid h-[34px] w-[34px] place-items-center rounded-pill bg-white text-[#111827] shadow-card transition-transform hover:scale-105 max-lg:before:absolute max-lg:before:-inset-[5px] max-lg:before:content-['']" />
      </div>

      <div className="flex flex-1 flex-col gap-1.5 pt-3.5 max-md:gap-1 max-md:pt-2.5">
        <div className="flex items-center justify-between gap-2 text-[12.5px]">
          <span className="inline-flex items-center gap-1 text-ink-500">
            <Star aria-hidden className="h-3.5 w-3.5 fill-gold text-gold" />
            <span className="font-semibold text-ink-900">{pkg.rating.toFixed(1)}</span>
            <span className="sr-only">out of 5</span>· {pkg.reviews.toLocaleString('en-IN')} reviews
          </span>
          {showBooked && pkg.bookedThisWeek && <span className="font-medium text-success-text">{pkg.bookedThisWeek} booked this week</span>}
        </div>
        <h3 className="line-clamp-2 text-[16.5px] font-semibold leading-[1.35] [font-family:inherit] max-md:text-[length:var(--m-card-title)]">
          {/* The ::after stretches this link over the whole card, so the card is one link without nesting the buttons inside it. */}
          <Link
            href="/tour-packages"
            className="after:absolute after:inset-0 after:z-[1] after:rounded-[14px] focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-[var(--focus-ring)]"
          >
            {pkg.title}
          </Link>
        </h3>
        <p className="line-clamp-1 text-[13px] text-ink-500">{pkg.route.map((r) => `${r.city} ${r.nights}N`).join(' → ')}</p>
        {includes.length > 0 && (
          <p className="line-clamp-1 text-[12.5px] text-ink-500">
            <span className="font-semibold text-primary">Includes</span> {includes.join(' · ')}
          </p>
        )}
        <div className="mt-auto flex items-end justify-between gap-3 border-t border-line pt-3">
          <div>
            {off > 0 && (
              <p className="flex items-center gap-2 text-[12.5px]">
                <s className="text-ink-500">{formatINR(pkg.compareAt)}</s>
                <span className="font-semibold text-success-text">{off}% off</span>
              </p>
            )}
            <p className="flex items-baseline gap-1.5">
              <span className="text-[20px] font-bold tabular-nums text-ink-900 max-md:text-[length:var(--m-price)]">{formatINR(pkg.price)}</span>
              <span className="text-[12px] text-ink-500">per person</span>
            </p>
          </div>
          <span aria-hidden className="shrink-0 text-[13px] font-semibold text-primary">View trip →</span>
        </div>
      </div>
    </article>
  );
}

/** A soft fade on the side of a sideways-scrolling row where more of it is out of view (mobile M2). Set inline, so it
 *  only ever applies while the row actually scrolls (below 1024px; the desktop chips wrap and never do). */
function useEdgeFade(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const sync = () => {
      const more = el.scrollWidth - el.clientWidth;
      const start = more > 1 && el.scrollLeft > 1;
      const end = more > 1 && el.scrollLeft < more - 1;
      const mask = start || end ? `linear-gradient(to right, ${start ? 'transparent, #000 40px' : '#000'}, ${end ? '#000 calc(100% - 40px), transparent' : '#000'})` : '';
      el.style.maskImage = mask;
      el.style.setProperty('-webkit-mask-image', mask);
    };
    sync();
    el.addEventListener('scroll', sync, { passive: true });
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => {
      el.removeEventListener('scroll', sync);
      ro.disconnect();
    };
  }, [ref]);
}
