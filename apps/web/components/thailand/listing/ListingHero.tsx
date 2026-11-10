import Image from 'next/image';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import { img } from '@/lib/thailand';
import { HeroActions, HeroSearch } from './HeroSearch';
import s from './listing.module.css';

const hero = img('hero-phi-phi-sunrise');

export function ListingHero() {
  return (
    <section className={s.hero} aria-labelledby="th-title">
      <Image src={hero.src} alt={hero.alt} fill priority sizes="100vw" placeholder="blur" blurDataURL={hero.blurDataURL} className={s.heroImg} />
      <div className={s.heroShade} aria-hidden />
      <div className={`container-av ${s.heroInner}`}>
        <nav aria-label="Breadcrumb" className={s.crumbs}>
          <ol>
            <li><Link href="/">Home</Link></li>
            <li><Link href="/tour-packages">Destinations</Link></li>
            <li><Link href="/tour-packages">Asia</Link></li>
            <li aria-current="page">Thailand</li>
          </ol>
        </nav>
        <p className={s.heroKicker}>South-East Asia</p>
        <h1 id="th-title" className={s.heroTitle}>
          Thailand <em>tours &amp; trips</em> 2026–27
        </h1>
        <p className={s.heroIntro}>
          Island-hopping in the Andaman Sea, Bangkok’s temples and markets, and the cool northern hills of Chiang Mai, planned by Thailand specialists and fully customisable.
        </p>
        <HeroSearch />
        <HeroActions />
      </div>
      <a href="#discover" className={s.scrollCue}>
        <span>Scroll to explore</span>
        <ChevronDown aria-hidden size={20} />
      </a>
      <p className={s.heroCredit}>{hero.caption}</p>
    </section>
  );
}
