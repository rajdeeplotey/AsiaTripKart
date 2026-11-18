import Image from 'next/image';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import type { DestinationData } from '@/lib/destinations';
import { focalStyle } from '../focal';
import { HeroEffect } from '../HeroEffect';
import { HeroActions, HeroSearch } from './HeroSearch';
import s from './listing.module.css';

export function ListingHero({ d }: { d: DestinationData }) {
  const { config, images } = d;
  const hero = images[config.hero.image]!;
  const mobile = config.hero.mobileImage ? images[config.hero.mobileImage] : undefined;
  return (
    <section className={s.hero} aria-labelledby="th-title">
      {mobile ? (
        <>
          {/* Desktop and phone crops of the same photo (the phone one keeps the subject in a tall frame). */}
          <Image src={hero.src} alt={hero.alt} fill priority sizes="100vw" placeholder={hero.blurDataURL ? 'blur' : 'empty'} blurDataURL={hero.blurDataURL} className={`${s.heroImg} ${s.heroWide}`} style={focalStyle(hero)} />
          <Image src={mobile.src} alt={mobile.alt} fill priority sizes="100vw" placeholder={mobile.blurDataURL ? 'blur' : 'empty'} blurDataURL={mobile.blurDataURL} className={`${s.heroImg} ${s.heroTall}`} />
        </>
      ) : (
        <Image src={hero.src} alt={hero.alt} fill priority sizes="100vw" placeholder="blur" blurDataURL={hero.blurDataURL} className={s.heroImg} />
      )}
      <div className={s.heroShade} aria-hidden />
      {config.accent?.effect && <HeroEffect kind={config.accent.effect} />}
      <div className={`container-av ${s.heroInner}`}>
        <nav aria-label="Breadcrumb" className={s.crumbs}>
          <ol>
            <li><Link href="/">Home</Link></li>
            <li><Link href="/tour-packages">Destinations</Link></li>
            <li><Link href="/tour-packages">Asia</Link></li>
            <li aria-current="page">{config.name}</li>
          </ol>
        </nav>
        <p className={s.heroKicker}>{config.region}</p>
        <h1 id="th-title" className={s.heroTitle}>
          {`${config.name} `}<em>{config.heading.accentWords}</em>{` ${config.heading.year}`}
        </h1>
        <p className={s.heroIntro}>{config.heroIntro}</p>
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
