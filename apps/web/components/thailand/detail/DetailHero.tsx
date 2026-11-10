import Image from 'next/image';
import Link from 'next/link';
import { Award, BedDouble, CalendarDays, Clock, MapPin, Star, Users } from 'lucide-react';
import type { Package } from '@/data/thailand/types';
import { beforeDiscount, durationLabel, fromPrice, img, inr, TIER_LABEL, TIER_STARS, tiersOf } from '@/lib/thailand';
import s from './detail.module.css';

const fmtDate = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

export function departuresText(p: Package) {
  if (p.departures.kind === 'daily') return 'Daily departures';
  const today = new Date().toISOString().slice(0, 10);
  const next = p.departures.dates.filter((d) => d >= today);
  if (!next.length) return 'New dates soon';
  return next.slice(0, 2).map(fmtDate).join(', ') + (next.length > 2 ? ` +${next.length - 2} more` : '');
}

export function DetailHero({ pkg }: { pkg: Package }) {
  const hero = img(pkg.images[0]!);
  const words = pkg.title.split(' ');
  const plain = words.slice(0, words.length - pkg.accentWords).join(' ');
  const accent = words.slice(words.length - pkg.accentWords).join(' ');
  const price = fromPrice(pkg);
  const kicker = pkg.category.split(' · ')[0];
  return (
    <section id="top" className={s.hero} aria-labelledby="pkg-title">
      <Image src={hero.src} alt={hero.alt} fill priority sizes="100vw" placeholder="blur" blurDataURL={hero.blurDataURL} className={s.heroImg} />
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
            <li><Link href="/destinations/thailand">Thailand</Link></li>
            <li><Link href={`/destinations/thailand?style=${pkg.styles[0]}`}>{kicker}</Link></li>
            <li aria-current="page">{pkg.title}</li>
          </ol>
        </nav>
        <p className={s.heroKicker}>{pkg.category}</p>
        <h1 id="pkg-title" className={s.heroTitle}>
          {plain} <em>{accent}</em>
        </h1>
        <p className={s.heroIntro}>{pkg.intro}</p>
        <div className={s.heroPrice}>
          {pkg.discountPct ? (
            <p className={s.heroWas}><s>{inr(beforeDiscount(price, pkg.discountPct))}</s> <span>{pkg.discountPct}% OFF</span></p>
          ) : null}
          <p className={s.heroNow}>From <strong>{inr(price)}</strong> per adult</p>
        </div>
        <div className={s.heroActions}>
          <a href="#prices" className={`${s.heroBtn} ${s.heroBtnPrimary}`}>See prices</a>
          <a href="#itinerary" className={`${s.heroBtn} ${s.heroBtnGhost}`}>See itinerary</a>
        </div>
      </div>
    </section>
  );
}

export function DetailFacts({ pkg }: { pkg: Package }) {
  const tiers = tiersOf(pkg);
  const facts = [
    { Icon: MapPin, label: `${pkg.cities.length} ${pkg.cities.length === 1 ? 'city' : 'cities'}`, value: pkg.cities.map((c) => c.name).join(', ') },
    { Icon: Users, label: 'Trip type', value: pkg.groupSize ? `${pkg.tripType} · ${pkg.groupSize}` : pkg.tripType === 'Private' ? 'Private trip' : pkg.tripType },
    { Icon: Clock, label: 'Duration', value: durationLabel(pkg) },
    { Icon: CalendarDays, label: 'Departures', value: departuresText(pkg) },
    { Icon: BedDouble, label: 'Hotels', value: tiers.map((t) => `${TIER_LABEL[t]} ${TIER_STARS[t]}★`).join(' · ') },
  ];
  return (
    <div className="container-av">
      <dl className={s.facts}>
        {facts.map(({ Icon, label, value }) => (
          <div key={label} className={s.fact}>
            <Icon aria-hidden size={21} strokeWidth={1.6} />
            <div><dt>{label}</dt><dd>{value}</dd></div>
          </div>
        ))}
      </dl>
    </div>
  );
}
