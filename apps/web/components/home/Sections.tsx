import Image from '@/components/ui/Image';
import Link from 'next/link';
import { Quote, Star } from 'lucide-react';
import {
  activities,
  destinations,
  formatINR,
  MONTHS,
  reviews,
  stories,
} from '@/lib/content';
import { listingHref } from '@/lib/destination-links';
import { photo } from '@/lib/images';
import { ThingsToDoRow, type ActivityItem } from './ThingsToDoRow';
import ttd from './things-to-do.module.css';
import { Rating, SectionHeading } from '@/components/ui/Primitives';

/* 3 · Trending destinations: a client component, for its region tabs and card row */
export { TrendingDestinations } from './TrendingDestinations';

/* 4 · Best-selling packages: a client component, for its filter chips */
export { BestSellers } from './BestSellers';

/* 5 · Travel by theme: the arch ring of themes over the active theme's top packages */
export { TravelByTheme } from './travel-by-theme/TravelByTheme';

/* 6 · Winter Sale: a client component, for its scroll-driven fly-in window and countdown.
   Off the homepage for now (2026-11-17); to bring it back, add <WinterSale /> after <TravelByTheme /> in app/(home)/page.tsx. */
export { WinterSale } from './WinterSale';

/* 7 · Things to do */
export function ThingsToDo() {
  return (
    <section id="things-to-do" className="section bg-surface lg:py-[calc(5rem*var(--fit))]" aria-label="Things to do">
      <div className="container-av">
        <div className="mb-8 max-w-2xl lg:mb-10">
          <p className={ttd.eyebrow}>Things to do</p>
          <h2 className={ttd.heading}>Tours, tickets &amp; experiences</h2>
          <p className="mt-3 text-body text-ink-600">Instant confirmation on most activities, with free cancellation up to 24 hours before.</p>
        </div>
        <ThingsToDoRow
          label="Things to do"
          items={activities.map((a): ActivityItem => {
            const p = photo(a.photo);
            return {
              title: a.title,
              city: a.city,
              duration: a.duration,
              rating: a.rating,
              reviews: a.reviews,
              priceLabel: formatINR(a.price),
              instant: a.instant,
              freeCancel: a.freeCancel,
              photos: [{ src: p.src, alt: p.alt }],
              // No activity pages yet: the card opens the city's existing listing.
              href: listingHref(a.city),
            };
          })}
        />
      </div>
    </section>
  );
}

/* 8 · Why book with us: its own file (decoration, icons and the card styles) */
export { WhyUs } from './WhyUs';

/* 10 · Seasonal picks. Off the homepage for now (2026-11-19); to bring it back, add <SeasonalPicks /> after <PlanMyTrip /> in app/(home)/page.tsx. */
export function SeasonalPicks() {
  const m = new Date().getMonth() + 1;
  const picks = destinations.filter((d) => d.bestMonths.includes(m)).slice(0, 4);
  return (
    <section className="section bg-surface lg:py-[calc(5rem*var(--fit))]" aria-label="Seasonal picks">
      <div className="container-av">
        <SectionHeading eyebrow="Seasonal picks" title={`Where to go in ${MONTHS[m - 1]}`} subtitle="Built from best-season data, so the weather is on your side." />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {picks.map((d) => {
            const p = photo(d.photo);
            return (
              <li key={d.name}>
                <Link href={listingHref(d.name)} className="group block">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-card">
                    <Image src={p.src} alt={p.alt} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                  </div>
                  <h3 className="mt-3 font-display text-h4 group-hover:text-primary">{d.name}</h3>
                  <p className="text-small text-ink-500">
                    Best: {d.bestMonths.map((b) => MONTHS[b - 1]!.slice(0, 3)).join(', ')} · from <span className="font-semibold text-accent-text">{formatINR(d.from)}</span>
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* 11 · Reviews. Off the homepage for now (2026-11-19); to bring it back, add <Reviews /> after <PlanMyTrip /> in app/(home)/page.tsx. */
export function Reviews() {
  return (
    <section className="section container-av lg:py-[calc(5rem*var(--fit))]" aria-label="Traveller reviews">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow mb-2">Traveller reviews</p>
          <h2 className="text-h2 lg:[font-size:calc(var(--text-h2)*var(--fit))]">Loved by travellers across India and beyond</h2>
          <p className="mt-2 text-micro text-ink-500">Sample reviews for this preview. Verified reviews are connected in Phase 3.</p>
        </div>
        <div className="flex items-center gap-4 rounded-card bg-surface px-6 py-4 shadow-card">
          <span className="font-display text-[2.75rem] font-bold leading-none text-ink-900">4.8</span>
          <div>
            <div className="flex">{Array.from({ length: 5 }, (_, i) => <Star key={i} aria-hidden className="h-4 w-4 fill-gold text-gold" />)}</div>
            <p className="mt-1 text-small text-ink-500">from 12,400+ reviews</p>
          </div>
        </div>
      </div>
      <ul className="grid gap-6 lg:grid-cols-3">
        {reviews.map((r) => {
          const p = photo(r.photo);
          return (
            <li key={r.name} className="card flex flex-col">
              <div className="relative aspect-[16/9]">
                <Image src={p.src} alt={p.alt} fill sizes="(min-width:1024px) 33vw, 100vw" className="object-cover" />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <Quote aria-hidden className="h-6 w-6 text-primary" />
                <p className="mt-2 flex-1 text-body">{r.body}</p>
                <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
                  <div>
                    <p className="font-semibold text-ink-900">{r.name}</p>
                    <p className="text-micro text-ink-500">{r.trip}</p>
                  </div>
                  <Rating value={r.rating} />
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* 12 · Travel stories */
// This section's own photos (Pexels, credits in public/images/stories/CREDITS.md), by article; the shared photo
// keys in lib/content.ts stay as they are for the other sections that use them.
const STORY_IMAGES: Record<string, { src: string; alt: string }> = {
  fuji: { src: '/images/stories/japan-cherry-blossoms.webp', alt: 'Cherry blossom trees in full bloom over the canal on the Philosopher’s Path in Kyoto, Japan' },
  r_central: { src: '/images/stories/uzbekistan-silk-road.webp', alt: 'Tiled arches in the sunlit courtyard of the Kalyan Mosque in Bukhara, Uzbekistan' },
  bhutan: { src: '/images/stories/bhutan-first-timers.webp', alt: 'Punakha Dzong beside the Mo Chhu river under a blue sky in Punakha, Bhutan' },
};

export function Stories() {
  return (
    <section
      className="section bg-surface lg:py-[calc(5rem*var(--fit))] [font-family:var(--aj-sans)] [&_h2]:[font-family:var(--aj-sans)] [&_h2]:font-semibold [&_h2]:tracking-[-0.01em] [&_h3]:[font-family:var(--aj-sans)] [&_h3]:font-medium"
      aria-label="Travel stories"
    >
      <div className="container-av">
        <div className="max-md:hidden">
          <SectionHeading eyebrow="Travel stories" title="Guides from our destination experts" action={{ label: 'Read the blog', href: '/#stories' }} />
        </div>
        {/* Phones (below 768px, mobile M3): the heading with "View all stories" beside it, then one swipe row. */}
        <div className="mb-5 flex items-end justify-between gap-4 md:hidden">
          <div className="min-w-0">
            <p className="eyebrow mb-2">Travel stories</p>
            <h2 className="text-h2 lg:[font-size:calc(var(--text-h2)*var(--fit))]">Guides from our destination experts</h2>
          </div>
          <Link href="/#stories" className="inline-flex min-h-11 shrink-0 items-center text-[13.5px] font-semibold text-primary">
            View all stories →
          </Link>
        </div>
        <ul className="grid gap-6 min-[600px]:grid-cols-2 md:grid-cols-3 max-md:no-scrollbar max-md:-mx-[var(--m-side)] max-md:flex max-md:snap-x max-md:snap-mandatory max-md:gap-3 max-md:overflow-x-auto max-md:overscroll-x-contain max-md:px-[var(--m-side)] max-md:scroll-px-[var(--m-side)]">
          {stories.map((s) => {
            const p = STORY_IMAGES[s.photo] ?? photo(s.photo);
            return (
              <li key={s.title} className="max-md:w-[min(78vw,340px)] max-md:shrink-0 max-md:snap-start">
                <Link href="/#stories" className="group block">
                  <div className="relative aspect-[16/calc(10*var(--fit))] overflow-hidden rounded-card">
                    <Image src={p.src} alt={p.alt} fill sizes="(max-width: 767px) min(78vw, 340px), 33vw" quality={88} className="object-cover transition-transform duration-700 group-hover:scale-105" />
                  </div>
                  <p className="eyebrow mt-4 max-md:mt-3 max-md:text-[11px]">{s.tag} · {s.minutes} min read</p>
                  <h3 className="mt-1 text-h4 leading-snug group-hover:text-primary max-md:line-clamp-2 max-md:text-[16px]">{s.title}</h3>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
