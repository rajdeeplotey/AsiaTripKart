import Image from 'next/image';
import Link from 'next/link';
import {
  BadgeIndianRupee, Binoculars, Flower2, Gem, Headset, Heart, Landmark, MapPinned, Mountain,
  PartyPopper, Quote, ReceiptText, ShieldCheck, Ship, Sparkles, Star, Users, WalletCards, type LucideIcon,
} from 'lucide-react';
import {
  activities,
  destinations,
  formatINR,
  MONTHS,
  reviews,
  stories,
  valueProps,
} from '@/lib/content';
import { listingHref } from '@/lib/destination-links';
import { photo } from '@/lib/images';
import { ThingsToDoRow, type ActivityItem } from './ThingsToDoRow';
import ttd from './things-to-do.module.css';
import { Rating, SectionHeading } from '@/components/ui/Primitives';

// Icon keys come from CMS data (themes, value props); unknown keys fall back to Sparkles.
const ICONS: Record<string, LucideIcon> = {
  Heart, Users, Mountain, Gem, Landmark, Flower2, PartyPopper, Binoculars, Ship,
  MapPinned, BadgeIndianRupee, ReceiptText, Headset, WalletCards, ShieldCheck,
};

function Icon({ name, className }: { name: string; className?: string }) {
  const C = ICONS[name] ?? Sparkles;
  return <C aria-hidden className={className} />;
}

/* 3 · Trending destinations: a client component, for its region tabs and card row */
export { TrendingDestinations } from './TrendingDestinations';

/* 4 · Best-selling packages: a client component, for its filter chips */
export { BestSellers } from './BestSellers';

/* 5 · Travel by theme: the arch ring of themes over the active theme's top packages */
export { TravelByTheme } from './travel-by-theme/TravelByTheme';

/* 6 · Winter Sale: a client component, for its scroll-driven fly-in window and countdown.
   Off the homepage for now (2026-11-17); to bring it back, add <WinterSale /> after <TravelByTheme /> in app/page.tsx. */
export { WinterSale } from './WinterSale';

/* 7 · Things to do */
export function ThingsToDo() {
  return (
    <section id="things-to-do" className="section bg-surface" aria-label="Things to do">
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

/* 8 · Why book with us */
export function WhyUs() {
  return (
    <section className="section container-av pb-0 lg:pb-0" aria-label="Why book with us">
      <SectionHeading eyebrow="Why AsiaTripKart" title="Travel with people who know Asia" />
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {valueProps.map((v) => (
          <li key={v.title} className="flex gap-4 rounded-card border border-line bg-surface p-6">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-pill bg-primary-50 text-primary">
              <Icon name={v.icon} className="h-6 w-6" />
            </span>
            <div>
              <h3 className="font-body text-body font-bold text-ink-900">{v.title}</h3>
              <p className="mt-1 text-small">{v.body}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* 10 · Seasonal picks */
export function SeasonalPicks() {
  const m = new Date().getMonth() + 1;
  const picks = destinations.filter((d) => d.bestMonths.includes(m)).slice(0, 4);
  return (
    <section className="section bg-surface" aria-label="Seasonal picks">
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

/* 11 · Reviews */
export function Reviews() {
  return (
    <section className="section container-av" aria-label="Traveller reviews">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow mb-2">Traveller reviews</p>
          <h2 className="text-h2">Loved by travellers across India and beyond</h2>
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
    <section className="section bg-surface" aria-label="Travel stories">
      <div className="container-av">
        <SectionHeading eyebrow="Travel stories" title="Guides from our destination experts" action={{ label: 'Read the blog', href: '/#stories' }} />
        <ul className="grid gap-6 md:grid-cols-3">
          {stories.map((s) => {
            const p = STORY_IMAGES[s.photo] ?? photo(s.photo);
            return (
              <li key={s.title}>
                <Link href="/#stories" className="group block">
                  <div className="relative aspect-[16/10] overflow-hidden rounded-card">
                    <Image src={p.src} alt={p.alt} fill sizes="(max-width: 900px) 100vw, 33vw" quality={88} className="object-cover transition-transform duration-700 group-hover:scale-105" />
                  </div>
                  <p className="eyebrow mt-4">{s.tag} · {s.minutes} min read</p>
                  <h3 className="mt-1 font-display text-h4 leading-snug group-hover:text-primary">{s.title}</h3>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
