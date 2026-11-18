import Image, { getImageProps } from 'next/image';
import type { CSSProperties } from 'react';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import type { DestinationData } from '@/lib/destinations';
import { HeroEffect } from '../HeroEffect';
import { HeroActions, HeroSearch } from './HeroSearch';
import s from './listing.module.css';

export function ListingHero({ d }: { d: DestinationData }) {
  const { config, images } = d;
  const hero = images[config.hero.image]!;
  const mobile = config.hero.mobileImage ? images[config.hero.mobileImage] : undefined;
  // Two crops of one photo as a single art-directed <picture>: each device downloads only its own crop.
  const art = mobile ? (() => {
    const common = { alt: hero.alt, fill: true, sizes: '100vw', priority: true } as const;
    const wide = getImageProps({ ...common, src: hero.src }).props;
    const { srcSet: tallSet, style, ...img } = getImageProps({ ...common, src: mobile.src }).props;
    const focal = hero.focal ? `${Math.round(hero.focal.fx * 100)}% ${Math.round(hero.focal.fy * 100)}%` : undefined;
    return { wideSet: wide.srcSet, tallSet, style: { ...style, ...(focal ? { '--focal': focal } : {}) } as CSSProperties, img };
  })() : null;
  return (
    <section className={s.hero} aria-labelledby="th-title">
      {art ? (
        <picture>
          <source media="(min-width: 768px)" srcSet={art.wideSet} sizes="100vw" />
          {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- props (incl. alt) come from getImageProps */}
          <img {...art.img} srcSet={art.tallSet} style={art.style} className={`${s.heroImg} ${s.heroArt}`} />
        </picture>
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
