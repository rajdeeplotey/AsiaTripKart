// Kept on purpose, owner's request: part of the previous trip page, no longer rendered (the trip page is now
// components/trip-page). Its exported helpers may still be used there.
import Image from '@/components/ui/Image';
import Link from 'next/link';
import { Award, BedDouble, CalendarDays, Clock, MapPin, Star, Users } from 'lucide-react';
import type { Package } from '@/data/destinations/types';
import type { DestinationData } from '@/lib/destinations';
import { destinationHref, durationLabel, fromPrice, inr, TIER_LABEL, TIER_STARS, tiersOf, wasPrice } from '@/lib/trips';
import { focalStyle } from '../focal';
import s from './detail.module.css';

const fmtDate = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

export function departuresText(p: Package) {
  if (!p.departures) return null;
  if (p.departures.kind === 'daily') return 'Daily departures';
  const today = new Date().toISOString().slice(0, 10);
  const next = p.departures.dates.filter((d) => d >= today);
  if (!next.length) return 'New dates soon';
  return next.slice(0, 2).map(fmtDate).join(', ') + (next.length > 2 ? ` +${next.length - 2} more` : '');
}

export function DetailHero({ pkg, d }: { pkg: Package; d: DestinationData }) {
  const { config } = d;
  const hero = d.images[pkg.images[0]!]!;
  const home = destinationHref(config.slug);
  const words = pkg.title.split(' ');
  const plain = words.slice(0, words.length - pkg.accentWords).join(' ');
  const accent = words.slice(words.length - pkg.accentWords).join(' ');
  const price = fromPrice(pkg);
  const kicker = pkg.category.split(' · ')[0];
  return (
    <section id="top" className={s.hero} aria-labelledby="pkg-title">
      <Image src={hero.src} alt={hero.alt} fill priority fetchPriority="high" sizes="100vw" placeholder={hero.blurDataURL ? 'blur' : 'empty'} blurDataURL={hero.blurDataURL} className={s.heroImg} style={focalStyle(hero)} />
      <div className={s.heroShade} aria-hidden />
      {(pkg.badge || (pkg.rating && pkg.reviewCount)) && (
        <div className={s.heroBadges}>
          {pkg.badge && <span className={s.laurel}><Award aria-hidden size={18} /> {pkg.badge}</span>}
          {pkg.rating && pkg.reviewCount ? <span className={s.rating}><Star aria-hidden size={16} fill="currentColor" /> {pkg.rating.toFixed(1)} <small>({pkg.reviewCount} reviews)</small></span> : null}
        </div>
      )}
      <div className={`container-av ${s.heroInner}`}>
        <nav aria-label="Breadcrumb" className={s.crumbs}>
          <ol>
            <li><Link href="/">Home</Link></li>
            <li><Link href={home}>{config.name}</Link></li>
            {pkg.styles[0] && <li><Link href={`${home}?style=${pkg.styles[0]}`}>{kicker}</Link></li>}
            <li aria-current="page">{pkg.title}</li>
          </ol>
        </nav>
        <p className={s.heroKicker}>{pkg.category}</p>
        <h1 id="pkg-title" className={s.heroTitle}>
          {plain} <em>{accent}</em>
        </h1>
        {pkg.intro && <p className={s.heroIntro}>{pkg.intro}</p>}
        <div className={s.heroPrice}>
          {pkg.discountPct ? (
            <p className={s.heroWas}><s>{inr(wasPrice(pkg, price))}</s> <span>{pkg.discountPct}% OFF</span></p>
          ) : null}
          <p className={s.heroNow}>From <strong>{inr(price)}</strong> per adult</p>
        </div>
        <div className={s.heroActions}>
          {/* Without tier prices or a day-by-day plan in the data, the buttons go to what the page does have. */}
          <a href={tiersOf(pkg).length ? '#prices' : '#inclusions'} className={`${s.heroBtn} ${s.heroBtnPrimary}`}>{tiersOf(pkg).length ? 'See prices' : 'What’s included'}</a>
          {pkg.itinerary.length > 0 ? <a href="#itinerary" className={`${s.heroBtn} ${s.heroBtnGhost}`}>See itinerary</a> : <a href="#overview" className={`${s.heroBtn} ${s.heroBtnGhost}`}>See photos</a>}
        </div>
      </div>
    </section>
  );
}

export function DetailFacts({ pkg }: { pkg: Package }) {
  const tiers = tiersOf(pkg);
  // Facts the package's data doesn't hold are left out (catalogue trips have no trip type, dates or hotel tiers).
  const facts = [
    { Icon: MapPin, label: `${pkg.cities.length} ${pkg.cities.length === 1 ? 'city' : 'cities'}`, value: pkg.cities.map((c) => c.name).join(', ') },
    pkg.tripType ? { Icon: Users, label: 'Trip type', value: pkg.groupSize ? `${pkg.tripType} · ${pkg.groupSize}` : pkg.tripType === 'Private' ? 'Private trip' : pkg.tripType } : null,
    { Icon: Clock, label: 'Duration', value: durationLabel(pkg) },
    departuresText(pkg) ? { Icon: CalendarDays, label: 'Departures', value: departuresText(pkg)! } : null,
    tiers.length ? { Icon: BedDouble, label: 'Hotels', value: tiers.map((t) => `${TIER_LABEL[t]} ${TIER_STARS[t]}★`).join(' · ') } : null,
  ].filter((f): f is NonNullable<typeof f> => !!f);
  return (
    <div className="container-av">
      <dl className={s.facts}>
        {facts.map(({ Icon, label, value }) => (
          <div key={label} className={s.fact}>
            <dt><Icon aria-hidden size={21} strokeWidth={1.6} />{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
